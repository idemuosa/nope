# chat/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, logout, authenticate
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from .models import Post, Comment, Like, ChatMessage
from .forms import RegisterForm, LoginForm, PostForm, CommentForm
from django.db.models import Q
from django.contrib.auth import get_user_model
from django.http import JsonResponse
import json
from django.views.decorators.csrf import csrf_exempt
from .models import MessageReaction, UserStatus
User = get_user_model()

# ---------- Base / Landing Page ----------


def base_view(request):
    """Render landing page with Get Started section"""
    return render(request, 'base.html')


@login_required
def private_chat(request, username):
    """View for a private chat with a specific user."""
    other_user = get_object_or_404(User, username=username)
    messages = ChatMessage.objects.filter(
        (Q(sender=request.user) & Q(receiver=other_user)) |
        (Q(sender=other_user) & Q(receiver=request.user))
    ).order_by('created_at')

    # Mark as seen
    messages.filter(receiver=request.user, seen=False).update(seen=True)

    # For the sidebar
    users = User.objects.exclude(id=request.user.id)

    return render(request, 'messages.html', {
        'other_user': other_user,
        'messages': messages,
        'users': users
    })


@login_required
@csrf_exempt
def save_message(request):
    if request.content_type == 'application/json':
        data = json.loads(request.body)
        receiver = User.objects.get(username=data['to'])
        msg = ChatMessage.objects.create(
            sender=request.user,
            receiver=receiver,
            message=data.get('message', '')
        )
    else:
        receiver = User.objects.get(username=request.POST.get('to'))
        msg = ChatMessage.objects.create(
            sender=request.user,
            receiver=receiver,
            file=request.FILES.get('file')
        )

    return JsonResponse({'id': msg.id})


# ---------- Register ----------
def register_view(request):
    if request.method == 'POST':
        form = RegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect('Chat:home')
    else:
        form = RegisterForm()
    return render(request, 'register.html', {'form': form})


# ---------- Login ----------
def login_view(request):
    error_message = None  # for template

    if request.method == 'POST':
        form = LoginForm(request.POST)
        if form.is_valid():
            username = form.cleaned_data['username']
            password = form.cleaned_data['password']

            # Check if user exists
            try:
                user_obj = User.objects.get(username=username)
            except User.DoesNotExist:
                error_message = "User not found. Please create an account."
                return render(request, 'login.html', {'form': form, 'error_message': error_message})

            # Authenticate password
            user = authenticate(request, username=username, password=password)
            if user is not None:
                # Handle "remember me"
                if not request.POST.get("remember_me"):
                    request.session.set_expiry(0)
                login(request, user)
                return redirect('Chat:home')
            else:
                error_message = "Incorrect password. Try again."
    else:
        form = LoginForm()

    return render(request, 'login.html', {'form': form, 'error_message': error_message})



# ---------- Logout ----------
@login_required
def logout_view(request):
    logout(request)
    return redirect('Chat:login')


# ---------- Home / Feed ----------
@login_required
def home_view(request):
    User = get_user_model()

    # Get all users who liked or commented on my posts
    my_posts = Post.objects.filter(user=request.user)
    liked_users = User.objects.filter(liked_posts__in=my_posts).distinct()
    commented_users = User.objects.filter(comments__post__in=my_posts).distinct()

    # Combine liked and commented users
    users = (liked_users | commented_users).distinct()

    post_form = PostForm(
        request.POST or None,
        request.FILES or None
    )
    comment_form = CommentForm()

    if request.method == 'POST' and post_form.is_valid():
        new_post = post_form.save(commit=False)
        new_post.user = request.user
        new_post.save()
        return redirect('Chat:home')

    posts = Post.objects.all().order_by('-created_at')

    return render(request, 'home.html', {
        'users': users,                # only users who liked/commented
        'posts': posts,
        'post_form': post_form,
        'comment_form': comment_form,
    })


# ---------- Like / Unlike ----------
@login_required
def like_post(request, post_id):
    post = get_object_or_404(Post, id=post_id)
    like, created = Like.objects.get_or_create(user=request.user, post=post)
    if not created:
        like.delete()
    return redirect('Chat:home')


# ---------- Delete Post ----------
@login_required
def delete_post(request, post_id):
    post = get_object_or_404(Post, id=post_id)
    if post.user == request.user:
        post.delete()
    return redirect('Chat:home')


# ---------- Comments ----------
@login_required
def add_comment(request, post_id):
    post = get_object_or_404(Post, id=post_id)
    if request.method == 'POST':
        form = CommentForm(request.POST)
        if form.is_valid():
            comment = form.save(commit=False)
            comment.user = request.user
            comment.post = post
            comment.save()
    return redirect('Chat:home')

@login_required
def private_chat(request, username):
    other_user = get_object_or_404(User, username=username)

    messages = ChatMessage.objects.filter(
        sender__in=[request.user, other_user],
        receiver__in=[request.user, other_user]
    ).order_by('timestamp')

    ChatMessage.objects.filter(
        sender=other_user,
        receiver=request.user,
        is_read=False
    ).update(is_read=True)

    return render(request, 'chat/private_chat.html', {
        'other_user': other_user,
        'messages': messages
    })

@login_required
def delete_comment(request, comment_id):
    comment = get_object_or_404(Comment, id=comment_id)

    if request.user != comment.user:
        messages.error(request, "You are not allowed to delete this comment.")
        return redirect('Chat:home')

    if request.method == "POST":
        comment.delete()
        messages.success(request, "Comment deleted successfully.")
    return redirect('Chat:home')


# ---------- Messaging ----------
@login_required
def send_message(request):
    # Use modern AJAX check
    if request.method == "POST" and request.headers.get('x-requested-with') == 'XMLHttpRequest':
        to_username = request.POST.get('to')
        text = request.POST.get('text')
        if to_username and text:
            try:
                receiver = User.objects.get(username=to_username)
            except User.DoesNotExist:
                return JsonResponse({"error": "User not found"}, status=404)
            msg = ChatMessage.objects.create(sender=request.user, receiver=receiver, text=text)
            return JsonResponse({
                "id": msg.id,
                "sender": msg.sender.username,
                "receiver": msg.receiver.username,
                "text": msg.text,
                "created_at": msg.created_at.strftime("%Y-%m-%d %H:%M:%S")
            })
    return JsonResponse({"error": "Invalid request"}, status=400)



@login_required
def fetch_messages(request, username):
    if request.headers.get('x-requested-with') == 'XMLHttpRequest':
        try:
            other_user = User.objects.get(username=username)
        except User.DoesNotExist:
            return JsonResponse({"error": "User not found"}, status=404)
        messages_qs = ChatMessage.objects.filter(
            sender__in=[request.user, other_user],
            receiver__in=[request.user, other_user]
        ).order_by("created_at")
        data = [
            {
                "sender": m.sender.username,
                "text": m.text,
                "created_at": m.created_at.strftime("%Y-%m-%d %H:%M:%S")
            } for m in messages_qs
        ]
        return JsonResponse({"messages": data})
    return JsonResponse({"error": "Invalid request"}, status=400)


@login_required
def messages_view(request):
    messages_list = ChatMessage.objects.filter(
        Q(sender=request.user) | Q(receiver=request.user)
    ).order_by('-created_at')

    return render(request, 'messages.html', {
        'messages_list': messages_list
    })


# ---------- Call ----------
@login_required
def call_view(request):
    call_type = request.GET.get('type')
    username = request.GET.get('user')
    return render(request, 'call.html', {'call_type': call_type, 'username': username})


def unread_count(request):
    if request.user.is_authenticated:
        return {
            'unread_count': ChatMessage.objects.filter(
                receiver=request.user, is_read=False
            ).count()
        }
    return {}


@login_required
def chat_history(request, username):
    other = User.objects.get(username=username)

    msgs = ChatMessage.objects.filter(
        sender__in=[request.user, other],
        receiver__in=[request.user, other]
    ).order_by("created_at")

    data = []
    for m in msgs:
        data.append({
            "id": m.id,
            "sender": m.sender.username,
            "message": m.message,
            "file": m.file.url if m.file else None,
            "voice": m.voice.url if m.voice else None,
            "delivered": m.delivered,
            "seen": m.seen,
        })

    return JsonResponse(data, safe=False)


@login_required
@csrf_exempt
def react_message(request):
    body = json.loads(request.body)
    msg = ChatMessage.objects.get(id=body["message_id"])

    MessageReaction.objects.update_or_create(
        message=msg,
        user=request.user,
        defaults={"emoji": body["emoji"]}
    )

    return JsonResponse({"status": "ok"})
@login_required
def toggle_like(request, post_id):
    post = Post.objects.get(id=post_id)
    user = request.user

    if user in post.likes.all():
        post.likes.remove(user)
        liked = False
    else:
        post.likes.add(user)
        liked = True

    return JsonResponse({'liked': liked, 'count': post.likes.count()})
@login_required
def dashboard_view(request):
    """View for the company charting dashboard."""
    from django.db.models import Count
    from django.db.models.functions import TruncDate
    
    # Message stats by day
    msg_stats = ChatMessage.objects.annotate(date=TruncDate('created_at')).values('date').annotate(count=Count('id')).order_by('date')
    
    # Top users by message count
    top_users = User.objects.annotate(num_messages=Count('sent_messages')).order_by('-num_messages')[:5]
    
    # Active users (online)
    active_users_count = UserStatus.objects.filter(is_online=True).count()
    total_messages = ChatMessage.objects.count()
    
    context = {
        'msg_stats_json': json.dumps([{ 'date': str(s['date']), 'count': s['count'] } for s in msg_stats]),
        'top_users': top_users,
        'active_users_count': active_users_count,
        'total_messages': total_messages,
    }
    return render(request, 'dashboard.html', context)

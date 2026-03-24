from django import forms
from django.contrib.auth import get_user_model
from .models import Post, Comment, ChatMessage

User = get_user_model()


# ==================================================
# REGISTER FORM
# ==================================================
class RegisterForm(forms.ModelForm):
    password = forms.CharField(widget=forms.PasswordInput, label="Password")
    password2 = forms.CharField(widget=forms.PasswordInput, label="Confirm Password")

    class Meta:
        model = User
        fields = ["username", "email"]

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("password")
        password2 = cleaned_data.get("password2")

        if password and password2 and password != password2:
            raise forms.ValidationError("Passwords do not match.")
        return cleaned_data

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data["password"])
        if commit:
            user.save()
        return user


# ==================================================
# LOGIN FORM
# ==================================================
class LoginForm(forms.Form):
    username = forms.CharField(label="Username")
    password = forms.CharField(widget=forms.PasswordInput, label="Password")
    remember_me = forms.BooleanField(required=False)


# ==================================================
# POST FORM
# ==================================================
class PostForm(forms.ModelForm):
    class Meta:
        model = Post
        fields = ["image", "caption"]


# ==================================================
# COMMENT FORM (content IS CORRECT HERE)
# ==================================================
class CommentForm(forms.ModelForm):
    class Meta:
        model = Comment
        fields = ["content"]
        widgets = {
            "content": forms.TextInput(
                attrs={
                    "class": "form-control",
                    "placeholder": "Write a comment..."
                }
            )
        }


# ==================================================
# CHAT MESSAGE FORM (FIXED)
# ==================================================
class ChatMessageForm(forms.ModelForm):
    class Meta:
        model = ChatMessage
        fields = ["message", "file", "voice"]  # ✅ CORRECT
        widgets = {
            "message": forms.TextInput(
                attrs={
                    "class": "form-control",
                    "placeholder": "Type a message..."
                }
            )
        }

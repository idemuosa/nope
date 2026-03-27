{% extends 'base.html' %}
{% block content %}
<div class="container text-center mt-3 call-container">

    <h3 id="callTitle">Call with {{ request.args.get('user') }}</h3>

    <!-- Video Streams -->
    <div class="streams">
        <div class="stream-box">
            <p>You</p>
            <video id="localVideo" autoplay muted playsinline class="stream-video"></video>
        </div>
        <div class="stream-box">
            <p>{{ request.args.get('user') }}</p>
            <video id="remoteVideo" autoplay playsinline class="stream-video"></video>
        </div>
    </div>

    <!-- Call Controls -->
    <div class="mt-3">
        <button id="endCall" class="btn btn-danger">End Call</button>
    </div>

</div>

<script>
// ---------------- WebRTC Setup ----------------
const callType = "{{ request.args.get('type') }}"; // 'voice' or 'video'
const remoteUser = "{{ request.args.get('user') }}";

// Get video elements
const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');

let localStream;
let pc; // RTCPeerConnection

// Media constraints
let constraints = callType === 'video' ? {video:true, audio:true} : {audio:true, video:false};

// Start media
async function initCall(){
    try {
        localStream = await navigator.mediaDevices.getUserMedia(constraints);
        localVideo.srcObject = localStream;

        // Create Peer Connection
        pc = new RTCPeerConnection();

        // Add local tracks
        localStream.getTracks().forEach(track => pc.addTrack(track, localStream));

        // Remote track
        pc.ontrack = event => {
            remoteVideo.srcObject = event.streams[0];
        };

        // Handle ICE candidates
        pc.onicecandidate = event => {
            if(event.candidate){
                // Send candidate to signaling server
                signaling.send(JSON.stringify({type:'candidate', candidate:event.candidate, to:remoteUser}));
            }
        };

        // Create Offer (if caller)
        if(window.opener){
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            signaling.send(JSON.stringify({type:'offer', offer:offer, to:remoteUser}));
        }

    } catch(err){
        alert('Could not access camera/mic: ' + err);
        console.error(err);
    }
}

// ----------------- Simple Signaling -----------------
// Using WebSocket to communicate with server (same host)
const signaling = new WebSocket(`ws://${window.location.host}/ws/call/`);

signaling.onopen = ()=>{ console.log("Connected to signaling server."); };
signaling.onmessage = async e=>{
    const data = JSON.parse(e.data);

    if(data.type === 'offer' && data.from === remoteUser){
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        signaling.send(JSON.stringify({type:'answer', answer:answer, to:data.from}));
    }

    if(data.type === 'answer' && data.from === remoteUser){
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
    }

    if(data.type === 'candidate' && data.from === remoteUser){
        try{
            await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        }catch(err){ console.error(err); }
    }
};

// End Call
document.getElementById('endCall').onclick = ()=>{
    pc.close();
    localStream.getTracks().forEach(track => track.stop());
    window.close();
};

initCall();
</script>

<!-- styles moved to static/css/responsive_chat.css -->
{% endblock %}

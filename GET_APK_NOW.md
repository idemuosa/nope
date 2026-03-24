# Getting Your APK in 10 Minutes (No Android SDK required)

Since generating an APK locally requires a 10GB+ Android SDK and complex setup, we will use **Expo EAS**, which builds your APK in the cloud and gives you a direct download link.

### Step 1: Install EAS CLI
In your local terminal (Windows PowerShell/CMD):
```bash
npm install -g eas-cli
```

### Step 2: Login or Create Account
```bash
eas login
```

### Step 3: Configure and Build
In your `mobile/` directory:
```bash
eas build:configure
eas build -p android --profile production
```

### Step 4: Download Your APK
After the build finishes (about 5-10 minutes), Expo will provide a QR code and a direct **URL**. Copy that URL into your browser to download the `.apk` file!

**This is the most professional and easiest way for you to get your dynamic chat app on your phone today.**

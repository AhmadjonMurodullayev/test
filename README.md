# 📱 Real-Time Notification App

A modern, real-time notification system built with Next.js, WebSocket, and Firebase Cloud Messaging. The app supports two user roles: **Admin** and **User**, with real-time notifications via WebSocket and push notifications.

## ✨ Features

### 🔐 Authentication & Roles
- **Role-based access control** (Admin/User)
- **Simple authentication simulation** with role selection
- **User ID management** for testing

### 👨‍💼 Admin Dashboard
- **User management** - View all registered users
- **Send notifications** - Create and send notifications to specific users
- **Real-time updates** - See user status and FCM token information
- **Statistics dashboard** - User counts and system status

### 👤 User Dashboard
- **Real-time notifications** via WebSocket connection
- **Push notifications** via Firebase Cloud Messaging
- **Notification management** - Mark as read, view history
- **Pull-to-refresh** functionality for mobile users
- **Connection status** indicators

### 🔔 Push Notifications
- **Firebase Cloud Messaging** integration
- **Browser permission handling**
- **Background notification support**
- **Token management** and backend synchronization

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, CSS Modules
- **UI Components**: Custom component library with shadcn/ui
- **Real-time**: STOMP WebSocket with SockJS
- **Push Notifications**: Firebase Cloud Messaging
- **State Management**: React Context + Hooks
- **HTTP Client**: Native Fetch API
- **Icons**: Lucide React
- **Notifications**: Sonner toast library

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Modern browser with WebSocket support

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd real-time-notification-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Setup**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_BACKEND_URL=https://api-auction.tenzorsoft.uz
   NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBRfSRHUszwxuoQuDNfWgpakrMS6IWOmMA
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=auction-e9696.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=auction-e9696
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=auction-e9696.firebasestorage.app
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=714963113012
   NEXT_PUBLIC_FIREBASE_APP_ID=1:714963113012:web:4abf85c9bebbefdf8f2661
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-F45ME0EVE6
   NEXT_PUBLIC_VAPID_KEY=BND5ym5-wvp3EIYvvOpdiDxDle9Wbp3mZhlqZvEwjSSxIPzWZ-MIFN61skPhmUVTRHkBjfBj7AkahbYDDNP9arU
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage

### First Time Setup

1. **Select Role**: Choose between Admin or User
2. **Enter User ID**: Use any numeric ID for testing
3. **Access Dashboard**: You'll be redirected to the appropriate dashboard

### Admin Features

1. **View Users**: See all registered users with their details
2. **Send Notifications**: 
   - Select a user from the dropdown
   - Enter notification title and message
   - Send instantly
3. **Monitor System**: View user statistics and system status

### User Features

1. **Real-time Notifications**: Receive notifications instantly via WebSocket
2. **Push Notifications**: Enable browser notifications for background alerts
3. **Notification Management**: Mark notifications as read, view history
4. **Mobile Support**: Pull-to-refresh functionality

## 🔌 API Endpoints

### Backend Integration

The app integrates with the following backend endpoints:

- **Get Users**: `GET /user/getAllUsers`
- **Send Notification**: `POST /notifications/create`
- **Save FCM Token**: `POST /notification/setFirebaseToken`

### WebSocket

- **Connection**: `wss://api-auction.tenzorsoft.uz/ws`
- **Subscribe**: `/topic/notification/getAllNotifications/{userId}`
- **Send**: `/app/notification/getAllNotifications/{userId}`

## 🎨 Design Features

### Modern UI/UX
- **Gradient backgrounds** and glass-morphism effects
- **Responsive design** for all device sizes
- **Smooth animations** and transitions
- **Interactive elements** with hover effects
- **Color-coded status indicators**

### Accessibility
- **Semantic HTML** structure
- **Keyboard navigation** support
- **Screen reader** friendly
- **High contrast** color schemes
- **Responsive typography**

## 📱 Mobile Features

- **Touch gestures** for pull-to-refresh
- **Responsive layouts** for small screens
- **Mobile-optimized** navigation
- **Touch-friendly** button sizes
- **Swipe gestures** support

## 🔧 Configuration

### Firebase Setup

1. **Project Configuration**: Already configured with provided credentials
2. **Service Worker**: Automatically registered for push notifications
3. **VAPID Key**: Configured for web push notifications
4. **Token Management**: Automatic FCM token handling

### WebSocket Configuration

- **STOMP Protocol**: For reliable message delivery
- **Auto-reconnection**: Handles connection drops gracefully
- **Error Handling**: Comprehensive error logging and recovery
- **Message Parsing**: Robust JSON message handling

## 🚨 Troubleshooting

### Common Issues

1. **WebSocket Connection Failed**
   - Check backend availability
   - Verify network connectivity
   - Check browser console for errors

2. **Push Notifications Not Working**
   - Ensure browser permissions are granted
   - Check Firebase configuration
   - Verify service worker registration

3. **Notifications Not Appearing**
   - Check WebSocket connection status
   - Verify user ID configuration
   - Check browser console for errors

### Debug Mode

Enable debug logging by opening browser console and looking for:
- `✅ Connected to WebSocket`
- `📤 Message sent to...`
- `📩 Pull request sent for user...`

## 📈 Performance

- **Lazy loading** of components
- **Optimized re-renders** with React hooks
- **Efficient WebSocket** message handling
- **Minimal bundle size** with tree shaking
- **Fast page loads** with Next.js optimization

## 🔒 Security

- **Input validation** on all forms
- **XSS protection** with proper escaping
- **CSRF protection** via proper headers
- **Secure WebSocket** connections
- **Environment variable** protection

## 🌟 Extra Features

### Enhanced User Experience
- **Pull-to-refresh** for mobile users
- **Real-time connection** status indicators
- **Toast notifications** for user feedback
- **Loading states** and skeleton screens
- **Error boundaries** for graceful failure handling

### Admin Enhancements
- **User statistics** dashboard
- **Real-time user** status monitoring
- **Bulk notification** capabilities (ready for implementation)
- **User activity** tracking (ready for implementation)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Backend Team** for providing the API endpoints
- **Firebase** for push notification services
- **STOMP.js** for WebSocket implementation
- **Next.js Team** for the amazing framework
- **Tailwind CSS** for the utility-first CSS framework

---

**Built with ❤️ for real-time communication**

For support or questions, please open an issue in the repository.

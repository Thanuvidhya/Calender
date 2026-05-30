# StudyCal - Plain HTML/CSS/JS Version

This is a plain HTML/CSS/JavaScript version of the Study Calendar application that runs directly in your browser without requiring Node.js, npm, or any build tools.

## Features

✅ **No Node.js required** - Runs directly in browser  
✅ **User authentication** - Register and login functionality  
✅ **Dashboard** - View study statistics  
✅ **Local storage** - Data persists in browser  
✅ **Responsive design** - Works on desktop and mobile  
✅ **Tailwind CSS** - Beautiful styling via CDN  

## How to Run

### Option 1: Direct File Open (Easiest)
Simply double-click `index.html` in your file explorer, or run:
```bash
start index.html
```

### Option 2: Using a Local Server (Recommended for development)
If you want to run it on a local server (to avoid browser security restrictions):

**Using Python:**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
Then open: http://localhost:8000

**Using PHP:**
```bash
php -S localhost:8000
```
Then open: http://localhost:8000

**Using VS Code Live Server extension:**
1. Install "Live Server" extension in VS Code
2. Right-click `index.html` and select "Open with Live Server"

## How to Use

### Register a New Account
1. Open the application
2. Click "Sign up" on the login page
3. Fill in your name, email, and password
4. Click "Sign Up"
5. You'll be automatically logged in and taken to the dashboard

### Login
1. Enter your registered email and password
2. Click "Log In"
3. You'll be taken to your dashboard

### Logout
Click the "Logout" button in the top right corner of the dashboard.

## Data Storage

All user data is stored in your browser's **localStorage**:
- User accounts: `studyCalendarUsers`
- Current session: `studyCalendarUser`
- User statistics: `studyCalendarStats_[userId]`

This means:
- ✅ Data persists even if you close the browser
- ✅ No backend server required
- ⚠️ Data is only available on the device/browser you registered on
- ⚠️ Clear browser data = lose all accounts and stats

## Features Included

- **Login/Register System**: Full authentication flow
- **Dashboard**: Shows user name and statistics
- **Statistics Tracking**: Study hours, tasks completed, study streak
- **Responsive UI**: Works on all screen sizes
- **Beautiful Design**: Gradient backgrounds, modern cards, smooth transitions

## Features Not Yet Implemented

- Calendar view (placeholder shown)
- Study session logging
- Task management
- Reports generation
- Rewards system

These can be added in future updates.

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Troubleshooting

**Application doesn't load?**
- Make sure you're opening `index.html`, not the `src` folder
- Check browser console for errors (F12)

**Styles not loading?**
- Check internet connection (Tailwind CSS loads from CDN)
- Try refreshing the page (Ctrl+R)

**Can't register/login?**
- Make sure JavaScript is enabled in your browser
- Check browser console for errors (F12)

**Data not persisting?**
- Check if localStorage is enabled in your browser
- Try a different browser

## Development

To modify the application:

- **HTML Structure**: Edit `index.html`
- **Styling**: Edit the `<style>` section in `index.html` or add custom CSS
- **JavaScript Logic**: Edit `app.js`

## Security Note

⚠️ **Important**: This is a demo/prototype application. In a production environment:
- Never store passwords in plain text (use hashing)
- Never store sensitive data in localStorage
- Use a proper backend database
- Implement proper authentication (JWT, sessions, etc.)
- Use HTTPS

## License

This is a converted version for educational purposes.

---

**Enjoy your Study Calendar app! 📚✨**
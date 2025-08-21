# Check-In Page

## Overview
The Check-In page is a new feature that allows visitors to complete their check-in process after registration. It follows the same styling and design patterns as the Register page.

## Route
- **URL**: `/check-in/{visitId}`
- **Component**: `CheckInComponent`
- **File Location**: `src/app/pages/check-in/`
- **Authentication**: Required (Protected by authGuard)

## Features

### Form Fields
1. **Additional Info** - Free text input for additional information
2. **Role/Position** - Free text input for visitor's role or position
3. **Duration** - Date and time range picker (start and end datetime inputs)
4. **Signature** - Interactive canvas for digital signature (supports both mouse and touch)
5. **Pass No** - Free text input for pass number

### Functionality
- **Clean Interface**: Minimal design without unnecessary headers
- **Signature Canvas**: Interactive drawing area with mouse and touch support
- **Form Validation**: All fields are required
- **Responsive Design**: Mobile-friendly layout
- **Error Handling**: User-friendly error messages
- **Navigation**: Cancel button returns to dashboard

### Technical Details
- **Canvas Drawing**: Implements mouse and touch event handling for signature capture
- **Form Validation**: Client-side validation with error notifications
- **Responsive Layout**: Bootstrap-based responsive grid system
- **Styling**: Consistent with register page using SCSS variables

## Usage
1. **Ensure you are logged in** - This page requires authentication
2. Navigate to `/check-in/{visitId}` where `{visitId}` is the actual visit ID
3. Fill in all required fields
4. Draw signature on the canvas (mouse or touch)
5. Click Submit to complete check-in
6. Use Clear Signature to reset the signature canvas
7. Use Cancel to return to dashboard

## Dependencies
- Angular Common Module
- Angular Forms Module
- Router and ActivatedRoute for navigation
- HttpService for API calls (future implementation)
- NotificationService for user feedback

## Future Enhancements
- API integration for submitting check-in data
- Signature verification and validation
- Duration validation (end time must be after start time)
- Photo capture integration
- QR code generation for completed check-in

# CampusPass - Department Event Ticket Booking Web Application

A full-stack, responsive web application for booking tickets for internal department events (technical fests, seminars, workshops, and competitions). Built using **React JS** for the frontend dynamic UI and **Python (Flask)** for backend business logic, input validation, and real-time ticket inventory management.

---

## 🌟 Features & Requirements

### 1. Event Details Module
- **Event Name**: Displays title of the event (e.g. *TechNova 2026 - Annual Technical Fest*).
- **Department Name**: Shows the organizing department (e.g. *Computer Science & Engineering*).
- **Event Date & Time**: Clear schedule and timestamp.
- **Venue**: Specific auditorium/lab location.
- **Ticket Price**: Unit ticket price in ₹.
- **Available Tickets Count**: Real-time count of remaining tickets out of total seats.
- **Status Badges**: Visual indicator tags (*High Availability*, *Fast Filling*, *Sold Out*).

### 2. Ticket Booking Module
- **User Inputs**: Full Name, Email ID, Department, Role/Category (*Student*, *Faculty*, *Staff*, *External Guest*), and Number of Tickets Required.
- **Real-Time Price Calculation**: Instant total amount calculation based on ticket quantity.
- **Prevent Overbooking**: Restricts requesting more tickets than currently available.
- **Reset Form**: Allows clearing all form fields and error messages with a single click.

### 3. Validation Requirements
- **Mandatory Fields**: Validates that all fields (Name, Email, Department, Tickets) are filled before submission.
- **Email Regex Validation**: Ensures email matches standard format (`name@domain.com`).
- **Positive Ticket Count**: Validates ticket input is a positive integer (`> 0`).
- **Graceful Error Messages**: Highlights invalid inputs with red borders and inline error explanations.

### 4. Output & Booking Summary
- **Real-Time State Update**: Decrements available tickets immediately upon successful booking.
- **Booking Summary Ticket Modal**: Displays:
  - Unique Booking ID (e.g., `TKT-A8F23B10`)
  - User Name, Email & Department
  - Event Name & Venue
  - Number of Tickets Booked
  - Price Breakdown & Total Amount Paid
  - Booking Date & Time Stamp
  - **Print Ticket** & **Close Modal** actions

---

## ⚙️ React Concepts Applied

1. **Functional Components**: Modular React architecture (`Header`, `EventSelector`, `EventDetails`, `BookingForm`, `BookingSummary`, `Notification`, and `App`).
2. **JSX**: Declarative UI markup with glassmorphic aesthetic & dark/light theme support.
3. **useState Hook**: Manages component state for form inputs, validation errors, event lists, active event selection, modal visibility, toasts, and loading spinners.
4. **Event Handling**: Standardized handlers for `onChange`, `onSubmit`, `onClick`, form resets, event switching, and theme toggling.
5. **Conditional Rendering**: Displays confirmation card/summary modal upon successful booking, shows "SOLD OUT" state banner, renders error messages conditionally, and handles loading spinners.

---

## 🚀 How to Run the Application

### Prerequisites
- Python 3.x installed on your system.
- Flask package installed (`pip install flask`).

### Step 1: Run the Backend & Frontend Server
Open your terminal in the project root directory and execute:
```bash
python app.py
```

### Step 2: Open in Browser
Open your browser and navigate to:
```
http://localhost:5000
```

---

## 🧪 Running Backend Unit Tests
To verify all ticket booking logic, validation handlers, email regex, and overbooking prevention:
```bash
python -m unittest test_booking.py
```

---

## 📂 Project Structure

```
Full Stack Pro/
├── app.py                      # Flask backend API & static server
├── test_booking.py             # Python automated unit tests
├── README.md                   # Project documentation
├── templates/
│   └── index.html              # HTML5 template loading React 18, Babel & CSS
└── static/
    ├── css/
    │   └── styles.css          # Design system, glassmorphism, animations & dark/light theme
    └── js/
        ├── App.js              # Main React root component
        └── components/
            ├── Header.js          # App header & theme toggle
            ├── EventSelector.js   # Department event tabs/selector
            ├── EventDetails.js    # Event Details Module component
            ├── BookingForm.js     # Ticket Booking Module component with validations
            ├── BookingSummary.js  # Confirmation & booking summary modal
            └── Notification.js    # Toast alert component
```

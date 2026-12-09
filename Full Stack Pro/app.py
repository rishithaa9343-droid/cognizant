from flask import Flask, render_template, jsonify, request
import re
from datetime import datetime
import uuid

app = Flask(__name__, static_folder='static', template_folder='templates')

# Initial mock data for internal department events
INITIAL_EVENTS = [
    {
        "id": 1,
        "name": "TechNova 2026 - Annual Technical Fest",
        "department": "Computer Science & Engineering",
        "date_time": "October 15, 2026 at 09:30 AM",
        "venue": "Main University Auditorium & CS Block",
        "price": 250.00,
        "available_tickets": 45,
        "total_tickets": 150,
        "category": "Technical Fest",
        "banner_color": "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
        "description": "Join the biggest inter-department technical festival featuring Hackathons, AI Code-offs, Robotics Wars, and Tech Expos!"
    },
    {
        "id": 2,
        "name": "AI & Quantum Computing National Seminar",
        "department": "Information Technology",
        "date_time": "November 05, 2026 at 10:00 AM",
        "venue": "Dr. APJ Abdul Kalam Seminar Hall",
        "price": 150.00,
        "available_tickets": 12,
        "total_tickets": 80,
        "category": "Seminar",
        "banner_color": "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)",
        "description": "An exclusive symposium featuring industry leaders from top AI research labs discussing LLMs, Quantum Supremacy, and Neural Architectures."
    },
    {
        "id": 3,
        "name": "CyberShield Hackathon & Workshop",
        "department": "Cyber Security & Networks",
        "date_time": "November 20, 2026 at 09:00 AM",
        "venue": "Advanced Cyber Security Lab - Room 302",
        "price": 200.00,
        "available_tickets": 5,
        "total_tickets": 50,
        "category": "Workshop",
        "banner_color": "linear-gradient(135deg, #059669 0%, #10b981 100%)",
        "description": "Hands-on ethical hacking bootcamp covering penetration testing, network forensics, and web application security defense."
    },
    {
        "id": 4,
        "name": "RoboPrix - Autonomous Robotics Competition",
        "department": "Electronics & Communication Engineering",
        "date_time": "December 02, 2026 at 11:00 AM",
        "venue": "ECE Indoor Sports Complex",
        "price": 100.00,
        "available_tickets": 0,
        "total_tickets": 60,
        "category": "Competition",
        "banner_color": "linear-gradient(135deg, #dc2626 0%, #ea580c 100%)",
        "description": "High-octane obstacle race for line-follower bots and autonomous drone navigators. Showcase your hardware engineering prowess!"
    }
]

INITIAL_USERS = [
    {
        "user_id": "USR-001",
        "name": "Ada Lovelace",
        "email": "ada.lovelace@univ.edu",
        "password": "student123",
        "department": "Information Technology",
        "category": "Student",
        "roll_number": "2026-IT-101"
    },
    {
        "user_id": "USR-002",
        "name": "Prof. Alan Turing",
        "email": "alan.turing@univ.edu",
        "password": "faculty123",
        "department": "Computer Science & Engineering",
        "category": "Faculty",
        "roll_number": "FAC-CS-88"
    }
]

INITIAL_BOOKINGS = [
    {
        "booking_id": "TKT-8A39F102",
        "user_name": "Prof. Alan Turing",
        "email": "alan.turing@univ.edu",
        "user_department": "Computer Science & Engineering",
        "category": "Faculty",
        "event_id": 1,
        "event_name": "TechNova 2026 - Annual Technical Fest",
        "department_name": "Computer Science & Engineering",
        "venue": "Main University Auditorium & CS Block",
        "date_time": "October 15, 2026 at 09:30 AM",
        "tickets_booked": 2,
        "unit_price": 250.00,
        "total_amount": 500.00,
        "timestamp": "August 01, 2026 - 10:15 AM"
    },
    {
        "booking_id": "TKT-5C91E44B",
        "user_name": "Ada Lovelace",
        "email": "ada.lovelace@univ.edu",
        "user_department": "Information Technology",
        "category": "Student",
        "event_id": 2,
        "event_name": "AI & Quantum Computing National Seminar",
        "department_name": "Information Technology",
        "venue": "Dr. APJ Abdul Kalam Seminar Hall",
        "date_time": "November 05, 2026 at 10:00 AM",
        "tickets_booked": 1,
        "unit_price": 150.00,
        "total_amount": 150.00,
        "timestamp": "August 01, 2026 - 02:40 PM"
    }
]

# In-memory database state
events_db = [dict(event) for event in INITIAL_EVENTS]
users_db = [dict(user) for user in INITIAL_USERS]
bookings_db = [dict(b) for b in INITIAL_BOOKINGS]

EMAIL_REGEX = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'

ADMIN_CREDENTIALS = {
    "username": "admin@campus.edu",
    "alt_username": "admin",
    "password": "admin123"
}

@app.route('/')
def index():
    return render_template('index.html')

# Admin Login Endpoint
@app.route('/api/login', methods=['POST'])
def admin_login():
    data = request.get_json() or {}
    username = str(data.get('username', '')).strip()
    password = str(data.get('password', '')).strip()

    if not username or not password:
        return jsonify({"status": "error", "message": "Username and password are required."}), 400

    if (username.lower() in [ADMIN_CREDENTIALS["username"].lower(), ADMIN_CREDENTIALS["alt_username"].lower()]) and password == ADMIN_CREDENTIALS["password"]:
        return jsonify({
            "status": "success",
            "message": "Login successful!",
            "user": {
                "name": "System Administrator",
                "email": "admin@campus.edu",
                "role": "admin"
            }
        })
    else:
        return jsonify({"status": "error", "message": "Invalid admin username or password."}), 401

# Student Registration Endpoint
@app.route('/api/register', methods=['POST'])
def student_register():
    data = request.get_json() or {}
    name = str(data.get('name', '')).strip()
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', '')).strip()
    department = str(data.get('department', '')).strip()
    category = str(data.get('category', 'Student')).strip()
    roll_number = str(data.get('roll_number', '')).strip()

    if not name or not email or not password or not department:
        return jsonify({"status": "error", "message": "Name, Email, Password, and Department are mandatory."}), 400

    if not re.match(EMAIL_REGEX, email):
        return jsonify({"status": "error", "message": "Invalid email address format."}), 400

    if len(password) < 4:
        return jsonify({"status": "error", "message": "Password must be at least 4 characters long."}), 400

    # Check duplicate email
    if any(u['email'].lower() == email for u in users_db):
        return jsonify({"status": "error", "message": "An account with this email address already exists. Please log in."}), 400

    new_id = f"USR-{uuid.uuid4().hex[:6].upper()}"
    new_user = {
        "user_id": new_id,
        "name": name,
        "email": email,
        "password": password,
        "department": department,
        "category": category,
        "roll_number": roll_number or "STU-GEN"
    }

    users_db.append(new_user)

    user_response = dict(new_user)
    user_response.pop('password', None)
    user_response['role'] = 'student'

    return jsonify({
        "status": "success",
        "message": "Account registered successfully!",
        "user": user_response
    })

# Student Login Endpoint
@app.route('/api/student-login', methods=['POST'])
def student_login():
    data = request.get_json() or {}
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', '')).strip()

    if not email or not password:
        return jsonify({"status": "error", "message": "Email and password are required."}), 400

    user = next((u for u in users_db if u['email'].lower() == email and u['password'] == password), None)
    if not user:
        return jsonify({"status": "error", "message": "Invalid email or password."}), 401

    user_response = dict(user)
    user_response.pop('password', None)
    user_response['role'] = 'student'

    return jsonify({
        "status": "success",
        "message": f"Welcome back, {user['name']}!",
        "user": user_response
    })

# Student Bookings Endpoint
@app.route('/api/user/bookings', methods=['GET'])
def get_user_bookings():
    email = str(request.args.get('email', '')).strip().lower()
    if not email:
        return jsonify({"status": "error", "message": "User email parameter is required."}), 400

    user_bookings = [b for b in bookings_db if b['email'].lower() == email]
    return jsonify({
        "status": "success",
        "bookings": user_bookings,
        "total_user_bookings": len(user_bookings)
    })

@app.route('/api/events', methods=['GET'])
def get_events():
    return jsonify({
        "status": "success",
        "events": events_db
    })

@app.route('/api/events/<int:event_id>', methods=['GET'])
def get_event_by_id(event_id):
    event = next((e for e in events_db if e['id'] == event_id), None)
    if not event:
        return jsonify({"status": "error", "message": "Event not found"}), 404
    return jsonify({"status": "success", "event": event})

@app.route('/api/events/add', methods=['POST'])
def add_event():
    data = request.get_json() or {}
    name = str(data.get('name', '')).strip()
    department = str(data.get('department', '')).strip()
    date_time = str(data.get('date_time', '')).strip()
    venue = str(data.get('venue', '')).strip()
    category = str(data.get('category', 'Technical Fest')).strip()
    description = str(data.get('description', '')).strip()

    try:
        price = float(data.get('price', 0))
        total_tickets = int(data.get('total_tickets', 0))
        available_tickets = int(data.get('available_tickets', total_tickets))
    except (ValueError, TypeError):
        return jsonify({"status": "error", "message": "Price and ticket counts must be valid numbers."}), 400

    if not name or not department or not date_time or not venue:
        return jsonify({"status": "error", "message": "Name, Department, Date/Time, and Venue are required."}), 400

    if price < 0 or total_tickets <= 0 or available_tickets < 0:
        return jsonify({"status": "error", "message": "Price must be non-negative and tickets must be positive."}), 400

    new_id = max([e['id'] for e in events_db], default=0) + 1
    new_event = {
        "id": new_id,
        "name": name,
        "department": department,
        "date_time": date_time,
        "venue": venue,
        "price": price,
        "total_tickets": total_tickets,
        "available_tickets": available_tickets,
        "category": category,
        "description": description or f"Internal event organized by Department of {department}.",
        "banner_color": "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)"
    }

    events_db.append(new_event)
    return jsonify({"status": "success", "message": "Event created successfully!", "event": new_event})

@app.route('/api/events/<int:event_id>', methods=['PUT'])
def edit_event(event_id):
    data = request.get_json() or {}
    event = next((e for e in events_db if e['id'] == event_id), None)
    if not event:
        return jsonify({"status": "error", "message": "Event not found."}), 404

    if 'name' in data: event['name'] = str(data['name']).strip()
    if 'department' in data: event['department'] = str(data['department']).strip()
    if 'date_time' in data: event['date_time'] = str(data['date_time']).strip()
    if 'venue' in data: event['venue'] = str(data['venue']).strip()
    if 'category' in data: event['category'] = str(data['category']).strip()
    if 'description' in data: event['description'] = str(data['description']).strip()

    if 'price' in data:
        try: event['price'] = float(data['price'])
        except (ValueError, TypeError): pass

    if 'available_tickets' in data:
        try: event['available_tickets'] = int(data['available_tickets'])
        except (ValueError, TypeError): pass

    if 'total_tickets' in data:
        try: event['total_tickets'] = int(data['total_tickets'])
        except (ValueError, TypeError): pass

    return jsonify({"status": "success", "message": "Event updated successfully!", "event": event})

@app.route('/api/events/<int:event_id>', methods=['DELETE'])
def delete_event(event_id):
    global events_db
    event = next((e for e in events_db if e['id'] == event_id), None)
    if not event:
        return jsonify({"status": "error", "message": "Event not found."}), 404

    events_db = [e for e in events_db if e['id'] != event_id]
    return jsonify({"status": "success", "message": f"Event '{event['name']}' deleted successfully!"})

@app.route('/api/book', methods=['POST'])
def book_tickets():
    data = request.get_json() or {}

    event_id = data.get('eventId')
    name = str(data.get('name', '')).strip()
    email = str(data.get('email', '')).strip().lower()
    department = str(data.get('department', '')).strip()
    category = str(data.get('category', 'Student')).strip()
    tickets_req = data.get('tickets')

    errors = {}
    if not event_id:
        errors['eventId'] = "Event selection is required."
    if not name:
        errors['name'] = "Full Name is required."
    if not email:
        errors['email'] = "Email ID is required."
    elif not re.match(EMAIL_REGEX, email):
        errors['email'] = "Please enter a valid email address (e.g. user@example.com)."

    if not department:
        errors['department'] = "Department name is required."

    if tickets_req is None or tickets_req == "":
        errors['tickets'] = "Number of tickets is required."
    else:
        try:
            tickets_num = int(tickets_req)
            if tickets_num <= 0:
                errors['tickets'] = "Number of tickets must be a positive integer greater than 0."
        except ValueError:
            errors['tickets'] = "Number of tickets must be a valid number."

    if errors:
        return jsonify({"status": "error", "message": "Validation failed", "errors": errors}), 400

    tickets_num = int(tickets_req)

    event = next((e for e in events_db if e['id'] == int(event_id)), None)
    if not event:
        return jsonify({"status": "error", "message": "Selected event does not exist."}), 404

    if tickets_num > event['available_tickets']:
        return jsonify({
            "status": "error",
            "message": f"Cannot book {tickets_num} ticket(s). Only {event['available_tickets']} ticket(s) are currently available.",
            "errors": {"tickets": f"Exceeds available count ({event['available_tickets']} left)."}
        }), 400

    event['available_tickets'] -= tickets_num
    total_amount = round(tickets_num * event['price'], 2)
    booking_id = f"TKT-{uuid.uuid4().hex[:8].upper()}"
    booking_timestamp = datetime.now().strftime("%B %d, %Y - %I:%M %p")

    booking_record = {
        "booking_id": booking_id,
        "user_name": name,
        "email": email,
        "user_department": department,
        "category": category,
        "event_id": event['id'],
        "event_name": event['name'],
        "department_name": event['department'],
        "venue": event['venue'],
        "date_time": event['date_time'],
        "tickets_booked": tickets_num,
        "unit_price": event['price'],
        "total_amount": total_amount,
        "timestamp": booking_timestamp
    }

    bookings_db.insert(0, booking_record)

    return jsonify({
        "status": "success",
        "message": "Tickets booked successfully!",
        "booking": booking_record,
        "updated_event": event
    })

@app.route('/api/bookings', methods=['GET'])
def get_bookings():
    return jsonify({
        "status": "success",
        "bookings": bookings_db,
        "total_bookings": len(bookings_db),
        "total_revenue": sum(b['total_amount'] for b in bookings_db)
    })

@app.route('/api/bookings/cancel', methods=['POST'])
def cancel_booking():
    global bookings_db
    data = request.get_json() or {}
    booking_id = data.get('booking_id')

    booking = next((b for b in bookings_db if b['booking_id'] == booking_id), None)
    if not booking:
        return jsonify({"status": "error", "message": "Booking not found."}), 404

    event = next((e for e in events_db if e['id'] == booking['event_id']), None)
    if event:
        event['available_tickets'] += booking['tickets_booked']

    bookings_db = [b for b in bookings_db if b['booking_id'] != booking_id]

    return jsonify({
        "status": "success",
        "message": f"Booking {booking_id} has been cancelled and {booking['tickets_booked']} ticket(s) refunded to inventory.",
        "updated_event": event
    })

@app.route('/api/reset', methods=['POST'])
def reset_state():
    global events_db, bookings_db, users_db
    events_db = [dict(event) for event in INITIAL_EVENTS]
    users_db = [dict(user) for user in INITIAL_USERS]
    bookings_db = [dict(b) for b in INITIAL_BOOKINGS]
    return jsonify({
        "status": "success",
        "message": "All event ticket counts, student accounts, and bookings have been reset to default.",
        "events": events_db
    })

if __name__ == '__main__':
    print("Starting Department Event Ticket Booking Server on http://localhost:5000")
    app.run(debug=True, port=5000)

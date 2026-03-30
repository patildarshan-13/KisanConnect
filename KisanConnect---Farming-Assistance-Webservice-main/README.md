# Fertilizer Recommendation System

A comprehensive agricultural application that provides fertilizer recommendations and connects farmers directly with consumers.

## Project Structure

- `api/` - Django REST API backend
- `react_app/` - React.js frontend application
- `chat_model/` - Machine learning models for chat functionality
- `image/` - Image processing utilities
- `requirements.txt` - Python dependencies
- `web_requirements.txt` - Additional web dependencies

## Features

- **Fertilizer Recommendation**: AI-powered fertilizer suggestions based on crop data
- **Crop Recommendation**: Intelligent crop selection based on soil and environmental factors
- **User Authentication**: Secure login and registration system
- **Farm Marker**: Location-based farming tools
- **Chat Interface**: AI-powered agricultural assistant

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 14+
- Django 3.2+

### Backend Setup

1. Create a virtual environment:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run database migrations:
   ```bash
   cd api
   python manage.py migrate
   ```

4. Start the Django server:
   ```bash
   python manage.py runserver
   ```

### Frontend Setup

1. Navigate to the React app:
   ```bash
   cd react_app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The React app will run on `http://localhost:3000` and connect to the Django API on `http://localhost:8000`.

## API Endpoints

- `POST /auth/token/login/` - User login
- `POST /user/` - User registration
- Additional endpoints for crop/fertilizer data and recommendations

## Technologies Used

- **Backend**: Django, Django REST Framework, SQLite
- **Frontend**: React.js, React Router, Axios
- **AI/ML**: TensorFlow, scikit-learn
- **Authentication**: JWT tokens

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

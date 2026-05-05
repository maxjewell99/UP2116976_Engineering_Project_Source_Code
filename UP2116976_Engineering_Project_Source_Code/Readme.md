# Setup Guide 

## Before You Start:

1. A database user has already been made, this is already included within the config.py file

2. Use this test account if you do not want to create an account in the webapp:
    - Username: john
    - Password: 6lB41RRX9Aqt

---


## Step 1: Create new virtual environment

Open terminal and enter:

```
python -m venv venv
```

---


## Step 2: Activate virtual environment

In terminal, enter:

```
.\venv\Scripts\activate.bat
```

Followed by: 

```
.\venv\Scripts\Activate.ps1
```

You should see (venv) at the start of your command prompt now like below:

```
(venv) C:\FYP>
```

---


## Step 3: Install Python dependancies

Enter:

```
pip install -r requirements.txt
```

---


## Step 4: Start Flask server

In the same terminal (where (venv) is activated):

```
cd Server
python app.py
```

**You should see:**
```
Connected to db: climbing_webapp
...
Running on http://127.0.0.1:5000
...
Press CTRL+C to quit
...
```

---

## Step 5: Use the webapp

Click or enter the URL from the terminal and enjoy!



import bcrypt

def hashPassword(plainPassword):

    passwordBytes = plainPassword.encode('utf-8')
    hashed = bcrypt.hashpw(passwordBytes, bcrypt.gensalt())
    return hashed.decode('utf-8')


def verifyPassword(plainPassword, hashedPassword):

    try:
        passwordBytes = plainPassword.encode('utf-8')
        hashedBytes = hashedPassword.encode('utf-8')
        
        # compare password with hash to confirm

        return bcrypt.checkpw(passwordBytes, hashedBytes)
    
    except Exception as error:
        print(f"Password verification error: {error}")
        return False





#!/usr/bin/env python3
import hashlib

def sha3_256_hash(text):
    """Hash text using SHA3-256 (same as Apache Commons DigestUtils.sha3_256Hex)"""
    return hashlib.sha3_256(text.encode('utf-8')).hexdigest()

# Admin credentials
username = "admin"
email = "admin@a4handicraft.com"
plain_password = "admin123"
hashed_password = sha3_256_hash(plain_password)
role = "CHEF"
location = "A4 Handicraft Store, Kathmandu"
phone = "+977-9800000000"

print("=" * 60)
print("A4 HANDICRAFT - ADMIN ACCOUNT SETUP")
print("=" * 60)
print(f"\nUsername: {username}")
print(f"Email: {email}")
print(f"Plain Password: {plain_password}")
print(f"Hashed Password: {hashed_password}")
print(f"Role: {role}")
print(f"Phone: {phone}")
print(f"Location: {location}")
print("\n" + "=" * 60)
print("SQL INSERT STATEMENT:")
print("=" * 60)

sql = f"""
-- Insert Admin/Shopkeeper Account
INSERT INTO user (username, email, password, role, location, phone_number) 
VALUES (
    '{username}',
    '{email}',
    '{hashed_password}',
    '{role}',
    '{location}',
    '{phone}'
);
"""

print(sql)
print("=" * 60)
print("\nTO USE THIS SQL:")
print("1. Copy the SQL statement above")
print("2. Open phpMyAdmin or MySQL Workbench")
print("3. Select 'gharkoswad' database")
print("4. Paste and execute the SQL")
print("\nOR use command line:")
print("   mysql -u root -p gharkoswad")
print("   Then paste the SQL statement")
print("=" * 60)
print("\nLOGIN CREDENTIALS:")
print(f"   Email: {email}")
print(f"   Password: {plain_password}")
print("=" * 60)

#!/bin/bash

USERNAME="testuser_$(date +%s)"

# Register
echo "1. Registering new user: $USERNAME"
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:8080/api/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$USERNAME\",\"password\":\"password\"}")
echo "Response: $REGISTER_RESPONSE"

# Login
echo -e "\n2. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$USERNAME\",\"password\":\"password\"}")
echo "Response: $LOGIN_RESPONSE"

# Extract Token (simple grep/sed as fallback for jq)
TOKEN=$(echo $LOGIN_RESPONSE | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')

if [ -z "$TOKEN" ]; then
    # Maybe the user was already registered, try logging in with the specific previous username?
    # Actually I used a unique username above, so it should be fine.
    # But wait, I used date +%s twice, so the seconds might have changed!
    # Let me fix the variable.
    echo "Failed to get token."
    exit 1
fi

echo -e "\n3. Accessing Protected Resource with Token..."
curl -v -X GET http://localhost:8080/api/bookmarks \
  -H "Authorization: Bearer $TOKEN"

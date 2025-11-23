const axios = require('axios');

const SERVER_URL = 'http://localhost:3001';
const USER_DATA = {
    fullName: 'Sai Hemanth',
    email: 'saihemanth2112@gmail.com',
    password: 'hemanth'
};

async function testAuth() {
    try {
        // Try to signup
        console.log('Attempting to sign up...');
        try {
            const signupRes = await axios.post(`${SERVER_URL}/api/auth/signup`, USER_DATA);
            console.log('Signup successful!');
            console.log('Token:', signupRes.data.token);
        } catch (signupErr) {
            if (signupErr.response && signupErr.response.data.error === 'User already exists') {
                console.log('User already exists, trying to login...');
            } else {
                console.error('Signup error:', signupErr.response ? signupErr.response.data : signupErr.message);
            }
        }

        // Login
        console.log('\nAttempting to login...');
        const loginRes = await axios.post(`${SERVER_URL}/api/auth/login`, {
            email: USER_DATA.email,
            password: USER_DATA.password
        });

        console.log('\nLogin successful!');
        console.log('Your token:', loginRes.data.token);
        console.log('\nTo use this token in your requests, add this header:');
        console.log(`Authorization: Bearer ${loginRes.data.token}`);

        return loginRes.data.token;
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

testAuth();
document.addEventListener('DOMContentLoaded', function() {
    // API Configuration
    const BASE_URL = 'https://api.hidepulsa.com/api/v1';
    const API_KEY = 'fd55c2bb-538d-48a6-b9f1-dd6ce3dac45c';
    const TELEGRAM_ID = '5747161722';
    const PASSWORD = '7c53154d32abb34a41c22c5f71eecf3b';
    
    // DOM Elements
    const requestOtpForm = document.getElementById('request-otp-form');
    const verifyOtpForm = document.getElementById('verify-otp-form');
    const phoneNumberInput = document.getElementById('phone-number');
    const otpCodeInput = document.getElementById('otp-code');
    const requestOtpBtn = document.getElementById('request-otp-btn');
    const verifyOtpBtn = document.getElementById('verify-otp-btn');
    const backBtn = document.getElementById('back-btn');
    const requestOtpMessage = document.getElementById('request-otp-message');
    const verifyOtpMessage = document.getElementById('verify-otp-message');
    const loading = document.getElementById('loading');
    
    // Store phone number for verification
    let currentPhoneNumber = '';
    
    // Request OTP
    requestOtpBtn.addEventListener('click', async function() {
        const phoneNumber = phoneNumberInput.value.trim();
        
        if (!phoneNumber) {
            showMessage(requestOtpMessage, 'Masukkan nomor HP XL', 'error');
            return;
        }
        
        // Format phone number (remove non-digit characters)
        const formattedPhone = phoneNumber.replace(/\D/g, '');
        
        if (formattedPhone.length < 10 || formattedPhone.length > 13) {
            showMessage(requestOtpMessage, 'Nomor HP tidak valid', 'error');
            return;
        }
        
        // Show loading
        toggleLoading(true);
        
        try {
            const response = await fetch(`${BASE_URL}/minta-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': API_KEY
                },
                body: JSON.stringify({
                    id_telegram: TELEGRAM_ID,
                    password: PASSWORD,
                    nomor_hp: formattedPhone
                })
            });
            
            const data = await response.json();
            
            if (data.data.status === 'success') {
                currentPhoneNumber = formattedPhone;
                showMessage(requestOtpMessage, 'OTP berhasil dikirim', 'success');
                
                // Switch to verification form after a delay
                setTimeout(() => {
                    requestOtpForm.classList.add('hidden');
                    verifyOtpForm.classList.remove('hidden');
                    requestOtpMessage.textContent = '';
                    otpCodeInput.value = '';
                }, 1500);
            } else {
                showMessage(requestOtpMessage, `Gagal: ${data.data.message}`, 'error');
            }
        } catch (error) {
            showMessage(requestOtpMessage, 'Terjadi kesalahan. Coba lagi nanti.', 'error');
            console.error('Error:', error);
        } finally {
            toggleLoading(false);
        }
    });
    
    // Verify OTP
    verifyOtpBtn.addEventListener('click', async function() {
        const otpCode = otpCodeInput.value.trim();
        
        if (!otpCode) {
            showMessage(verifyOtpMessage, 'Masukkan kode OTP', 'error');
            return;
        }
        
        if (otpCode.length < 4) {
            showMessage(verifyOtpMessage, 'Kode OTP terlalu pendek', 'error');
            return;
        }
        
        // Show loading
        toggleLoading(true);
        
        try {
            const response = await fetch(`${BASE_URL}/verif-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': API_KEY
                },
                body: JSON.stringify({
                    id_telegram: TELEGRAM_ID,
                    password: PASSWORD,
                    nomor_hp: currentPhoneNumber,
                    kode_otp: otpCode
                })
            });
            
            const data = await response.json();
            
            if (data.data.status === 'success') {
                showMessage(verifyOtpMessage, 'Verifikasi berhasil! Anda telah login.', 'success');
                
                // Reset form after successful verification
                setTimeout(() => {
                    verifyOtpForm.classList.add('hidden');
                    requestOtpForm.classList.remove('hidden');
                    verifyOtpMessage.textContent = '';
                    phoneNumberInput.value = '';
                    currentPhoneNumber = '';
                }, 3000);
            } else {
                showMessage(verifyOtpMessage, `Verifikasi gagal: ${data.data.message}`, 'error');
            }
        } catch (error) {
            showMessage(verifyOtpMessage, 'Terjadi kesalahan. Coba lagi nanti.', 'error');
            console.error('Error:', error);
        } finally {
            toggleLoading(false);
        }
    });
    
    // Back button
    backBtn.addEventListener('click', function() {
        verifyOtpForm.classList.add('hidden');
        requestOtpForm.classList.remove('hidden');
        verifyOtpMessage.textContent = '';
    });
    
    // Helper functions
    function showMessage(element, message, type) {
        element.textContent = message;
        element.className = 'message ' + type;
        element.classList.remove('hidden');
    }
    
    function toggleLoading(show) {
        if (show) {
            loading.classList.remove('hidden');
            requestOtpBtn.disabled = true;
            verifyOtpBtn.disabled = true;
            backBtn.disabled = true;
        } else {
            loading.classList.add('hidden');
            requestOtpBtn.disabled = false;
            verifyOtpBtn.disabled = false;
            backBtn.disabled = false;
        }
    }
});
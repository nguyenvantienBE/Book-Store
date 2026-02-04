package com.nguyenvantien.demo.service;

import com.nguyenvantien.demo.entity.OtpVerification;
import com.nguyenvantien.demo.exception.OtpException;
import com.nguyenvantien.demo.repository.OtpVerificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    private final OtpVerificationRepository otpRepository;
    private final EmailService emailService;

    @Value("${otp.expiry-minutes}")
    private Integer expiryMinutes;

    @Value("${otp.max-attempts}")
    private Integer maxAttempts;

    @Value("${otp.resend-cooldown-seconds}")
    private Integer resendCooldownSeconds;

    public String generateOtp() {
        Random random = new Random();
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }

    @Transactional
    public int requestOtp(String email) {
        // Check for existing recent OTP
        Optional<OtpVerification> existingOtp = otpRepository.findTopByEmailOrderByCreatedAtDesc(email);

        if (existingOtp.isPresent()) {
            OtpVerification otp = existingOtp.get();
            long secondsSinceCreation = Duration.between(otp.getCreatedAt(), LocalDateTime.now()).getSeconds();

            if (secondsSinceCreation < resendCooldownSeconds) {
                int remainingSeconds = (int) (resendCooldownSeconds - secondsSinceCreation);
                throw new OtpException("Please wait " + remainingSeconds + " seconds before requesting a new OTP");
            }
        }

        // Generate and save new OTP
        String otpCode = generateOtp();
        LocalDateTime expiryTime = LocalDateTime.now().plusMinutes(expiryMinutes);

        OtpVerification otpVerification = OtpVerification.builder()
                .email(email)
                .otpCode(otpCode)
                .expiryTime(expiryTime)
                .verified(false)
                .attempts(0)
                .build();

        otpRepository.save(otpVerification);

        // Send OTP email
        emailService.sendOtpEmail(email, otpCode);

        log.info("OTP generated and sent to: {}", email);
        return resendCooldownSeconds;
    }

    @Transactional
    public void verifyOtp(String email, String otpCode) {
        OtpVerification otp = otpRepository.findTopByEmailOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new OtpException("No OTP found for this email"));

        if (otp.getVerified()) {
            throw new OtpException("OTP already verified");
        }

        if (otp.isExpired()) {
            throw new OtpException("OTP has expired. Please request a new one");
        }

        if (otp.isMaxAttemptsReached()) {
            throw new OtpException("Maximum verification attempts reached. Please request a new OTP");
        }

        if (!otp.getOtpCode().equals(otpCode)) {
            otp.incrementAttempts();
            otpRepository.save(otp);
            int remainingAttempts = maxAttempts - otp.getAttempts();
            throw new OtpException("Invalid OTP. " + remainingAttempts + " attempts remaining");
        }

        // Mark as verified
        otp.setVerified(true);
        otpRepository.save(otp);

        log.info("OTP verified successfully for: {}", email);
    }

    public boolean isOtpVerified(String email) {
        Optional<OtpVerification> otp = otpRepository.findTopByEmailOrderByCreatedAtDesc(email);
        return otp.isPresent() && otp.get().getVerified() && !otp.get().isExpired();
    }

    @Transactional
    public void cleanupExpiredOtps() {
        otpRepository.deleteExpiredOtps(LocalDateTime.now());
        log.info("Cleaned up expired OTPs");
    }
}

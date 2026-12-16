package org.emaniyamottukal.emannalam.common.config;

import org.emaniyamottukal.emannalam.users.Role;
import org.emaniyamottukal.emannalam.users.UserAccount;
import org.emaniyamottukal.emannalam.users.UserAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DevSeedConfig {

    @Bean
    CommandLineRunner seedDemoAccounts(
        UserAccountRepository userRepo,
        PasswordEncoder encoder,
        @Value("${app.seed-demo-data:false}") boolean seedEnabled,
        @Value("${app.demo-password:}") String demoPassword
    ) {
        return args -> {
            if (!seedEnabled || demoPassword == null || demoPassword.isBlank()) {
                return;
            }
            createIfMissing(userRepo, encoder, "usr-admin-01", "admin@emaniyamottukal.org",
                "Haji Abdul Rahman", "ஹாஜி அப்துல் ரஹ்மான்", Role.ADMIN.name(), demoPassword);
            createIfMissing(userRepo, encoder, "usr-mem-104", "yusuf.m@example.org",
                "Mohamed Yusuf", "முகமது யூசுப்", Role.MEMBER.name(), demoPassword);
            createIfMissing(userRepo, encoder, "usr-don-218", "fathima.b@example.org",
                "Dr. Fathima Beevi", "டாக்டர் பாத்திமா பீவி", Role.DONOR.name(), demoPassword);
            createIfMissing(userRepo, encoder, "usr-ben-305", "syed.ibrahim@example.org",
                "Syed Ibrahim", "சையத் இப்ராஹிம்", Role.BENEFICIARY.name(), demoPassword);
            createIfMissing(userRepo, encoder, "usr-vol-412", "aisha.s@example.org",
                "Aisha Siddiqa", "ஆயிஷா சித்தீகா", Role.VOLUNTEER.name(), demoPassword);
        };
    }

    private void createIfMissing(
        UserAccountRepository repo,
        PasswordEncoder encoder,
        String id,
        String email,
        String name,
        String nameTa,
        String role,
        String rawPassword
    ) {
        if (repo.findByEmailIgnoreCase(email).isPresent()) {
            return;
        }
        UserAccount u = new UserAccount();
        u.setId(id);
        u.setEmail(email);
        u.setFullName(name);
        u.setFullNameTa(nameTa);
        u.setRole(role);
        u.setPasswordHash(encoder.encode(rawPassword));
        repo.save(u);
    }
}

import { z } from 'zod';

export const STRONG_PASSWORD_RULES = [
    {
        id: 'length',
        label: 'At least 8 characters',
        test: (pw) => pw.length >= 8,
    },
    {
        id: 'uppercase',
        label: 'At least one uppercase letter (A–Z)',
        test: (pw) => /[A-Z]/.test(pw),
    },
    {
        id: 'lowercase',
        label: 'At least one lowercase letter (a–z)',
        test: (pw) => /[a-z]/.test(pw),
    },
    {
        id: 'number',
        label: 'At least one number (0–9)',
        test: (pw) => /[0-9]/.test(pw),
    },
    {
        id: 'special',
        label: 'At least one special character (@#$%&*!)',
        test: (pw) => /[^A-Za-z0-9\s]/.test(pw),
    },
];

export function evaluateStrongPassword(password = '') {
    const checks = STRONG_PASSWORD_RULES.map((rule) => ({
        ...rule,
        met: rule.test(password),
    }));
    const metCount = checks.filter((c) => c.met).length;
    return {
        checks,
        metCount,
        allMet: metCount === STRONG_PASSWORD_RULES.length,
    };
}

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, 'Email address is required.')
        .email('Please enter a valid email address.'),
    password: z.string().min(1, 'Password is required.'),
    rememberMe: z.boolean().optional(),
});

export const registerSchema = z
    .object({
    fullName: z
        .string()
        .trim()
        .min(2, 'Full name must be at least 2 characters.')
        .max(100, 'Full name must be under 100 characters.'),
    email: z
        .string()
        .trim()
        .min(1, 'Email address is required.')
        .email('Please enter a valid email address.'),
    phone: z
        .string()
        .trim()
        .regex(/^[+]?[\d\s-]{10,15}$/, 'Enter a valid 10–15 digit phone number.'),
    accountType: z.enum(['CUSTOMER', 'AGENT']),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters.')
        .regex(/[A-Z]/, 'Password must include an uppercase letter.')
        .regex(/[a-z]/, 'Password must include a lowercase letter.')
        .regex(/[0-9]/, 'Password must include a number.')
        .regex(/[^A-Za-z0-9\s]/, 'Password must include a special character.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    acceptTerms: z.boolean().refine((val) => val === true, {
        message: 'You must accept the Terms and Conditions to register.',
    }),
})
    .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
});

export const forgotPasswordEmailSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, 'Email address is required.')
        .email('Please enter a valid email address.'),
});

export const resetPasswordSchema = z
    .object({
    otp: z
        .string()
        .trim()
        .regex(/^\d{6}$/, 'Enter the 6-digit OTP sent to your email.'),
    newPassword: z
        .string()
        .min(8, 'Password must be at least 8 characters.')
        .regex(/[A-Z]/, 'Password must include an uppercase letter.')
        .regex(/[a-z]/, 'Password must include a lowercase letter.')
        .regex(/[0-9]/, 'Password must include a number.')
        .regex(/[^A-Za-z0-9\s]/, 'Password must include a special character.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
})
    .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
});

import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function passwordMatchValidator(passwordControlName = 'password', confirmPasswordControlName = 'confirmPassword'): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
        const password = group.get(passwordControlName);
        const confirm = group.get(confirmPasswordControlName);
        if (!password || !confirm) return null;

        const pwd = password.value ?? '';
        const conf = confirm.value ?? '';
        const currentErrors = confirm.errors ? { ...confirm.errors } : null;

        if (pwd !== conf) confirm.setErrors({ ...(currentErrors ?? {}), passwordsMismatch: true });
        return null;
    };
}

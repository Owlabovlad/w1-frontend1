
import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { AtSign, Lock, LogIn, Mail, Send, KeyRound } from 'lucide-react';

// --- Reusable UI Components ---

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: React.ReactNode;
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ icon, error, ...props }, ref) => (
  <div className="w-full">
    <div className={`relative flex items-center text-gray-400 focus-within:text-[#ed3253]`}>
      <div className="absolute left-3">{icon}</div>
      <input
        {...props}
        ref={ref}
        className={`w-full pl-12 pr-4 py-3 bg-gray-100 border-2 ${error ? 'border-red-400' : 'border-transparent'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ed3253] focus:border-transparent placeholder-gray-400 text-gray-800`}
      />
    </div>
    {error && <p className="text-red-500 text-xs mt-1 ml-1">{error}</p>}
  </div>
));

const Button: React.FC<{ children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit' | 'reset'; className?: string; }> = ({ children, onClick, type = 'button', className = '' }) => (
  <button
    type={type}
    onClick={onClick}
    className={`w-full flex items-center justify-center gap-2 bg-[#ed3253] text-white font-bold py-3 px-4 rounded-lg hover:bg-opacity-90 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ed3253] ${className}`}
  >
    {children}
  </button>
);


// --- Auth Layout ---

export const AuthLayout: React.FC = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
    <div className="w-full max-w-md">
       <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-[#1f0f2e]">AudioStream</h1>
            <p className="text-gray-500 mt-2">Analytics Dashboard</p>
        </div>
      <div className="bg-white p-8 rounded-2xl shadow-lg">
        <Outlet />
      </div>
    </div>
  </div>
);


// --- Sign In Page ---

const signInSchema = yup.object().shape({
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

type SignInFormData = yup.InferType<typeof signInSchema>;

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const { control, handleSubmit, formState: { errors } } = useForm<SignInFormData>({
    resolver: yupResolver(signInSchema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = (data: SignInFormData) => {
    console.log(data);
    navigate('/main/dashboard');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center text-[#1f0f2e]">Sign In</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <Input {...field} icon={<AtSign size={20} />} placeholder="Email" error={errors.email?.message} />
          )}
        />
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <Input {...field} icon={<Lock size={20} />} type="password" placeholder="Password" error={errors.password?.message} />
          )}
        />
        <Button type="submit">
          <LogIn size={20} />
          <span>Sign In</span>
        </Button>
      </form>
      <div className="text-center">
        <Link to="/auth/forgot-password" className="text-sm font-medium text-[#ed3253] hover:underline">
          Forgot password?
        </Link>
      </div>
    </div>
  );
};


// --- Forgot Password Page ---

const emailSchema = yup.object().shape({
  email: yup.string().email('Invalid email').required('Email is required'),
});
type EmailFormData = yup.InferType<typeof emailSchema>;

const passwordSchema = yup.object().shape({
    newPassword: yup.string().min(6, 'Password must be at least 6 characters').required('New password is required'),
});
type PasswordFormData = yup.InferType<typeof passwordSchema>;

export const ForgotPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState<'email' | 'password'>('email');

    const { control: emailControl, handleSubmit: handleEmailSubmit, formState: { errors: emailErrors } } = useForm<EmailFormData>({
        resolver: yupResolver(emailSchema),
        defaultValues: { email: '' }
    });

    const { control: passwordControl, handleSubmit: handlePasswordSubmit, formState: { errors: passwordErrors } } = useForm<PasswordFormData>({
        resolver: yupResolver(passwordSchema),
        defaultValues: { newPassword: '' }
    });

    const onEmailSubmit = (data: EmailFormData) => {
        console.log('Password reset requested for:', data.email);
        setStep('password');
    };

    const onPasswordSubmit = (data: PasswordFormData) => {
        console.log('New password set:', data.newPassword);
        navigate('/main/dashboard');
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center text-[#1f0f2e]">Reset Password</h2>
            {step === 'email' ? (
                <form onSubmit={handleEmailSubmit(onEmailSubmit)} className="space-y-4">
                    <p className="text-sm text-gray-600 text-center">Enter your email to receive a password reset link.</p>
                     <Controller
                        name="email"
                        control={emailControl}
                        render={({ field }) => (
                            <Input {...field} icon={<Mail size={20} />} placeholder="Enter your email" error={emailErrors.email?.message} />
                        )}
                    />
                    <Button type="submit">
                        <Send size={20} />
                        <span>Send Reset Link</span>
                    </Button>
                </form>
            ) : (
                <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
                     <p className="text-sm text-gray-600 text-center">Enter your new password.</p>
                     <Controller
                        name="newPassword"
                        control={passwordControl}
                        render={({ field }) => (
                            <Input {...field} icon={<KeyRound size={20} />} type="password" placeholder="New Password" error={passwordErrors.newPassword?.message} />
                        )}
                    />
                    <Button type="submit">
                        <LogIn size={20} />
                        <span>Reset & Sign In</span>
                    </Button>
                </form>
            )}
             <div className="text-center">
                <Link to="/auth/sign-in" className="text-sm font-medium text-[#ed3253] hover:underline">
                    Back to Sign In
                </Link>
            </div>
        </div>
    );
};

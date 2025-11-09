import React, { useState } from 'react';
import Logo from './Logo';
import { MailIcon, LockIcon, ProfileIcon, PhoneIcon } from './icons';
import { supabase } from '../services/supabaseClient';

const AuthInput: React.FC<{
    icon: React.ReactNode;
    type: string;
    placeholder: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ icon, type, placeholder, value, onChange }) => (
    <div className="relative flex items-center text-zinc-400 focus-within:text-white transition-colors duration-300 input-glow-focus rounded-xl">
        <div className="absolute left-4">{icon}</div>
        <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className="w-full pl-12 pr-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl focus:outline-none focus:border-zinc-500 transition-colors duration-300"
        />
    </div>
);


const AuthScreen: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
            } else { // Signup
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    phone,
                    options: {
                        data: {
                            username: name,
                        }
                    }
                });
                if (error) throw error;
            }
        } catch (error: any) {
            setError(error.error_description || error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen w-screen flex flex-col items-center justify-center p-6 bg-black animate-fade-in text-white">
            <div className="w-full max-w-sm">
                <header className="text-center mb-10 animate-parallax-rise">
                    <Logo className="w-40 h-auto mx-auto text-white mb-4" />
                    <p className="text-zinc-400">Master real-world conversations.</p>
                </header>

                <main className="animate-parallax-rise" style={{ animationDelay: '100ms' }}>
                    {error && <p className="text-red-500 text-center mb-4 text-sm">{error}</p>}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {!isLogin && (
                           <AuthInput 
                                icon={<ProfileIcon className="w-5 h-5" />}
                                type="text"
                                placeholder="Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        )}
                        {!isLogin && (
                            <AuthInput
                                icon={<PhoneIcon className="w-5 h-5" />}
                                type="tel"
                                placeholder="Phone (e.g., +14155552671)"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        )}
                        <AuthInput 
                            icon={<MailIcon className="w-5 h-5" />}
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <AuthInput 
                            icon={<LockIcon className="w-5 h-5" />}
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-black font-bold py-4 px-6 rounded-full transition-all duration-300 hover:scale-105 active:scale-100 disabled:opacity-50 disabled:cursor-not-allowed animate-pulse-glow"
                        >
                            {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Sign Up')}
                        </button>
                    </form>
                </main>

                <footer className="text-center mt-8 animate-parallax-rise" style={{ animationDelay: '200ms' }}>
                    <button onClick={() => setIsLogin(!isLogin)} className="text-zinc-400 hover:text-white text-sm transition-colors duration-300">
                        {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default AuthScreen;
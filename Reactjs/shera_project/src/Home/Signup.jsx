import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CloudCog, Mail, Lock, Eye, EyeOff, ArrowLeft, User, Phone, Building, BookOpen, GraduationCap, Microscope, AlertCircle, CheckCircle } from 'lucide-react';

const Signup = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        role: 'student',
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phoneNo: '',
        institution: '',
        department: '',
        // Student-specific
        studentId: '',
        academicLevel: 'Undergraduate',
        // Researcher-specific
        researchArea: '',
        experienceYears: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const roles = [
        { value: 'student', label: 'Student', icon: GraduationCap, color: 'from-blue-500 to-cyan-500', desc: 'Learn and explore ML predictions' },
        { value: 'researcher', label: 'Researcher', icon: Microscope, color: 'from-emerald-500 to-teal-500', desc: 'Advanced analysis and experiments' }
    ];

    const academicLevels = ['Undergraduate', 'Graduate', 'PhD'];
    const researchAreas = ['Cloud Computing', 'Machine Learning', 'Energy Optimization', 'Distributed Systems', 'Other'];

    const validateStep1 = () => {
        const newErrors = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        } else if (formData.fullName.trim().length < 3) {
            newErrors.fullName = 'Name must be at least 3 characters';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleRoleChange = (roleValue) => {
        setFormData(prev => ({ ...prev, role: roleValue }));
        setApiError(''); // Clear API error on role change
        setErrors({}); // Clear all field errors
    };

    const validateStep2 = () => {
        const newErrors = {};

        if (!formData.phoneNo.trim()) {
            newErrors.phoneNo = 'Phone number is required';
        } else if (!/^\+?[\d\s-]{10,}$/.test(formData.phoneNo)) {
            newErrors.phoneNo = 'Invalid phone number';
        }

        if (!formData.institution.trim()) {
            newErrors.institution = 'Institution is required';
        }

        if (!formData.department.trim()) {
            newErrors.department = 'Department is required';
        }

        if (formData.role === 'student') {
            if (!formData.studentId.trim()) {
                newErrors.studentId = 'Student ID is required';
            }
        }

        if (formData.role === 'researcher') {
            if (!formData.researchArea) {
                newErrors.researchArea = 'Research area is required';
            }
            if (!formData.experienceYears) {
                newErrors.experienceYears = 'Experience is required';
            } else if (formData.experienceYears < 0 || formData.experienceYears > 50) {
                newErrors.experienceYears = 'Invalid experience years';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNextStep = () => {
        if (validateStep1()) {
            setCurrentStep(2);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');

        if (!validateStep2()) return;

        setLoading(true);

        try {
            const payload = {
                role: formData.role.toUpperCase(),
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password,
                phoneNo: formData.phoneNo,
                institution: formData.institution,
                department: formData.department
            };

            if (formData.role === 'student') {
                payload.studentId = formData.studentId;
                payload.academicLevel = formData.academicLevel;
            } else if (formData.role === 'researcher') {
                payload.researchArea = formData.researchArea;
                payload.experienceYears = parseInt(formData.experienceYears);
            }

            const response = await fetch('http://localhost:8080/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Navigate to login with success message
                navigate('/login', {
                    state: {
                        message: data.message || 'Registration successful! Please wait for admin approval.',
                        email: formData.email
                    }
                });
            } else {
                setApiError(data.message || 'Registration failed. Please try again.');
            }
        } catch (error) {
            console.error('Signup error:', error);
            setApiError('Unable to connect to server. Please check if the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
        if (apiError) setApiError('');
    };

    return (
        <div className="min-h-screen bg-black text-white overflow-hidden relative flex items-center justify-center py-12">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/50 via-black to-blue-950/50"></div>
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-20 left-20 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute top-40 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                    <div className="absolute bottom-20 left-1/3 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
            </div>

            {/* Back to Home Button */}
            <Link
                to="/"
                className="absolute top-8 left-8 z-50 flex items-center space-x-2 text-slate-400 hover:text-emerald-400 transition-colors group"
            >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span>Back to Home</span>
            </Link>

            {/* Signup Card */}
            <div className="relative z-10 w-full max-w-2xl px-6">
                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-3xl blur-3xl opacity-30"></div>

                    <div className="relative bg-slate-900/80 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-8 shadow-2xl">
                        {/* Logo */}
                        <div className="flex items-center justify-center mb-8">
                            <div className="relative">
                                <CloudCog className="w-16 h-16 text-emerald-400" />
                                <div className="absolute inset-0 blur-xl bg-emerald-500/50"></div>
                            </div>
                        </div>

                        {/* Header */}
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-black mb-2">
                                <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-400 bg-clip-text text-transparent">
                                    Create Account
                                </span>
                            </h1>
                            <p className="text-slate-400">Join SHERA and start optimizing cloud resources</p>
                        </div>

                        {/* Progress Steps */}
                        <div className="flex items-center justify-center mb-8">
                            <div className="flex items-center space-x-4">
                                <div className={`flex items-center space-x-2 ${currentStep === 1 ? 'text-emerald-400' : 'text-slate-500'}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${currentStep === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-700'
                                        }`}>1</div>
                                    <span className="text-sm font-semibold">Account</span>
                                </div>
                                <div className={`w-16 h-1 ${currentStep === 2 ? 'bg-emerald-500' : 'bg-slate-700'}`}></div>
                                <div className={`flex items-center space-x-2 ${currentStep === 2 ? 'text-emerald-400' : 'text-slate-500'}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${currentStep === 2 ? 'bg-emerald-500 text-white' : 'bg-slate-700'
                                        }`}>2</div>
                                    <span className="text-sm font-semibold">Details</span>
                                </div>
                            </div>
                        </div>

                        {/* API Error Message */}
                        {apiError && (
                            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start space-x-3">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-400 text-sm">{apiError}</p>
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Step 1: Account Information */}
                            {currentStep === 1 && (
                                <>
                                    {/* Role Selection */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-3">
                                            Select Your Role
                                        </label>
                                        <div className="grid grid-cols-2 gap-4">
                                            {roles.map((role) => {
                                                const Icon = role.icon;
                                                return (
                                                    <button
                                                        key={role.value}
                                                        type="button"
                                                        onClick={() => handleRoleChange(role.value)}  // Changed this line
                                                        className={`relative p-6 rounded-xl border-2 transition-all text-left ${formData.role === role.value
                                                                ? 'border-emerald-500 bg-emerald-500/10'
                                                                : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                                                            }`}
                                                    >
                                                        <Icon className={`w-8 h-8 mb-3 ${formData.role === role.value ? 'text-emerald-400' : 'text-slate-400'
                                                            }`} />
                                                        <div className={`text-lg font-bold mb-1 ${formData.role === role.value ? 'text-emerald-400' : 'text-slate-300'
                                                            }`}>
                                                            {role.label}
                                                        </div>
                                                        <p className="text-xs text-slate-400">{role.desc}</p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Full Name */}
                                    <div>
                                        <label htmlFor="fullName" className="block text-sm font-semibold text-slate-300 mb-2">
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <input
                                                type="text"
                                                id="fullName"
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                className={`w-full pl-12 pr-4 py-3 bg-slate-800/50 border ${errors.fullName ? 'border-red-500' : 'border-slate-700'
                                                    } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        {errors.fullName && (
                                            <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                <AlertCircle className="w-4 h-4" />
                                                <span>{errors.fullName}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-semibold text-slate-300 mb-2">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                className={`w-full pl-12 pr-4 py-3 bg-slate-800/50 border ${errors.email ? 'border-red-500' : 'border-slate-700'
                                                    } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                placeholder="you@example.com"
                                            />
                                        </div>
                                        {errors.email && (
                                            <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                <AlertCircle className="w-4 h-4" />
                                                <span>{errors.email}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Password */}
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="password" className="block text-sm font-semibold text-slate-300 mb-2">
                                                Password
                                            </label>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    id="password"
                                                    name="password"
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    className={`w-full pl-12 pr-12 py-3 bg-slate-800/50 border ${errors.password ? 'border-red-500' : 'border-slate-700'
                                                        } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                    placeholder="••••••"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition-colors"
                                                >
                                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                            {errors.password && (
                                                <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                    <AlertCircle className="w-4 h-4" />
                                                    <span>{errors.password}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-300 mb-2">
                                                Confirm Password
                                            </label>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    id="confirmPassword"
                                                    name="confirmPassword"
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                    className={`w-full pl-12 pr-12 py-3 bg-slate-800/50 border ${errors.confirmPassword ? 'border-red-500' : 'border-slate-700'
                                                        } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                    placeholder="••••••"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition-colors"
                                                >
                                                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                            {errors.confirmPassword && (
                                                <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                    <AlertCircle className="w-4 h-4" />
                                                    <span>{errors.confirmPassword}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Next Button */}
                                    <button
                                        type="button"
                                        onClick={handleNextStep}
                                        className="w-full py-4 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-emerald-500/50 transition-all hover:scale-[1.02]"
                                    >
                                        Next Step
                                    </button>
                                </>
                            )}

                            {/* Step 2: Additional Details */}
                            {currentStep === 2 && (
                                <>
                                    {/* Phone Number */}
                                    <div>
                                        <label htmlFor="phoneNo" className="block text-sm font-semibold text-slate-300 mb-2">
                                            Phone Number
                                        </label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <input
                                                type="tel"
                                                id="phoneNo"
                                                name="phoneNo"
                                                value={formData.phoneNo}
                                                onChange={handleChange}
                                                className={`w-full pl-12 pr-4 py-3 bg-slate-800/50 border ${errors.phoneNo ? 'border-red-500' : 'border-slate-700'
                                                    } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                placeholder="+1 234 567 8900"
                                            />
                                        </div>
                                        {errors.phoneNo && (
                                            <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                <AlertCircle className="w-4 h-4" />
                                                <span>{errors.phoneNo}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Institution & Department */}
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="institution" className="block text-sm font-semibold text-slate-300 mb-2">
                                                Institution
                                            </label>
                                            <div className="relative">
                                                <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                                <input
                                                    type="text"
                                                    id="institution"
                                                    name="institution"
                                                    value={formData.institution}
                                                    onChange={handleChange}
                                                    className={`w-full pl-12 pr-4 py-3 bg-slate-800/50 border ${errors.institution ? 'border-red-500' : 'border-slate-700'
                                                        } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                    placeholder="University Name"
                                                />
                                            </div>
                                            {errors.institution && (
                                                <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                    <AlertCircle className="w-4 h-4" />
                                                    <span>{errors.institution}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="department" className="block text-sm font-semibold text-slate-300 mb-2">
                                                Department
                                            </label>
                                            <div className="relative">
                                                <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                                <input
                                                    type="text"
                                                    id="department"
                                                    name="department"
                                                    value={formData.department}
                                                    onChange={handleChange}
                                                    className={`w-full pl-12 pr-4 py-3 bg-slate-800/50 border ${errors.department ? 'border-red-500' : 'border-slate-700'
                                                        } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                    placeholder="Computer Science"
                                                />
                                            </div>
                                            {errors.department && (
                                                <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                    <AlertCircle className="w-4 h-4" />
                                                    <span>{errors.department}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Student-specific fields */}
                                    {formData.role === 'student' && (
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="studentId" className="block text-sm font-semibold text-slate-300 mb-2">
                                                    Student ID
                                                </label>
                                                <input
                                                    type="text"
                                                    id="studentId"
                                                    name="studentId"
                                                    value={formData.studentId}
                                                    onChange={handleChange}
                                                    className={`w-full px-4 py-3 bg-slate-800/50 border ${errors.studentId ? 'border-red-500' : 'border-slate-700'
                                                        } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                    placeholder="STU123456"
                                                />
                                                {errors.studentId && (
                                                    <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                        <AlertCircle className="w-4 h-4" />
                                                        <span>{errors.studentId}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <label htmlFor="academicLevel" className="block text-sm font-semibold text-slate-300 mb-2">
                                                    Academic Level
                                                </label>
                                                <select
                                                    id="academicLevel"
                                                    name="academicLevel"
                                                    value={formData.academicLevel}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500 transition-colors"
                                                >
                                                    {academicLevels.map(level => (
                                                        <option key={level} value={level}>{level}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    {/* Researcher-specific fields */}
                                    {formData.role === 'researcher' && (
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="researchArea" className="block text-sm font-semibold text-slate-300 mb-2">
                                                    Research Area
                                                </label>
                                                <select
                                                    id="researchArea"
                                                    name="researchArea"
                                                    value={formData.researchArea}
                                                    onChange={handleChange}
                                                    className={`w-full px-4 py-3 bg-slate-800/50 border ${errors.researchArea ? 'border-red-500' : 'border-slate-700'
                                                        } rounded-xl text-white focus:outline-none focus:border-emerald-500 transition-colors`}
                                                >
                                                    <option value="">Select Area</option>
                                                    {researchAreas.map(area => (
                                                        <option key={area} value={area}>{area}</option>
                                                    ))}
                                                </select>
                                                {errors.researchArea && (
                                                    <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                        <AlertCircle className="w-4 h-4" />
                                                        <span>{errors.researchArea}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <label htmlFor="experienceYears" className="block text-sm font-semibold text-slate-300 mb-2">
                                                    Experience (Years)
                                                </label>
                                                <input
                                                    type="number"
                                                    id="experienceYears"
                                                    name="experienceYears"
                                                    min="0"
                                                    max="50"
                                                    value={formData.experienceYears}
                                                    onChange={handleChange}
                                                    className={`w-full px-4 py-3 bg-slate-800/50 border ${errors.experienceYears ? 'border-red-500' : 'border-slate-700'
                                                        } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors`}
                                                    placeholder="5"
                                                />
                                                {errors.experienceYears && (
                                                    <div className="flex items-center space-x-1 mt-2 text-red-400 text-sm">
                                                        <AlertCircle className="w-4 h-4" />
                                                        <span>{errors.experienceYears}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Buttons */}
                                    <div className="flex space-x-4">
                                        <button
                                            type="button"
                                            onClick={() => setCurrentStep(1)}
                                            className="flex-1 py-4 bg-slate-800/50 border border-slate-700 rounded-xl font-semibold hover:border-emerald-500/50 transition-all"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-emerald-500/50 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                        >
                                            {loading ? (
                                                <>
                                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                    <span>Creating Account...</span>
                                                </>
                                            ) : (
                                                <span>Create Account</span>
                                            )}
                                        </button>
                                    </div>
                                </>
                            )}
                        </form>

                        {/* Divider */}
                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-700"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-slate-900 text-slate-400">Already have an account?</span>
                            </div>
                        </div>

                        {/* Login Link */}
                        <Link
                            to="/login"
                            className="block w-full py-4 bg-slate-800/50 border border-slate-700 rounded-xl font-semibold text-center hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all"
                        >
                            Sign In Instead
                        </Link>
                    </div>
                </div>

                {/* Footer Note */}
                <div className="mt-6 text-center">
                    <p className="text-xs text-slate-500">
                        By creating an account, you agree to SHERA's Terms of Service and Privacy Policy
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
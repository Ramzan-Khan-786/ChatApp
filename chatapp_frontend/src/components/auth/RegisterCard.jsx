import { useState } from 'react';

function RegisterCard() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const passwordsMatch =
    formData.password === formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!passwordsMatch) {
      alert('Passwords do not match.');
      return;
    }

    const payload = {
      fullname: formData.fullname,
      username: formData.username,
      email: formData.email,
      password: formData.password,
    };

    console.log(payload);

    // Example:
    // await axios.post('/api/auth/register', payload);
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div>
        <label className="block text-sm mb-1">Full Name</label>
        <input
          type="text"
          name="fullname"
          value={formData.fullname}
          onChange={handleChange}
          placeholder="Enter your name"
          className="w-full border border-gray-400 px-2 py-1 outline-none focus:border-blue-600"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Username</label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Enter your username"
          className="w-full border border-gray-400 px-2 py-1 outline-none focus:border-blue-600"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          className="w-full border border-gray-400 px-2 py-1 outline-none focus:border-blue-600"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Password</label>

        <div className="flex">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            className="flex-1 border border-gray-400 border-r-0 px-2 py-1 outline-none focus:border-blue-600"
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="border border-gray-400 bg-gray-200 hover:bg-gray-300 px-3 text-sm"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm mb-1">Confirm Password</label>

        <div className="flex">
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your password"
            className={`flex-1 border border-r-0 px-2 py-1 outline-none ${
              formData.confirmPassword && !passwordsMatch
                ? 'border-red-500'
                : 'border-gray-400 focus:border-blue-600'
            }`}
          />

          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className="border border-gray-400 bg-gray-200 hover:bg-gray-300 px-3 text-sm"
          >
            {showConfirmPassword ? 'Hide' : 'Show'}
          </button>
        </div>

        {formData.confirmPassword && !passwordsMatch && (
          <p className="text-xs text-red-600 mt-1">
            Passwords do not match.
          </p>
        )}

        {formData.confirmPassword && passwordsMatch && (
          <p className="text-xs text-green-600 mt-1">
            ✓ Passwords match.
          </p>
        )}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={!passwordsMatch || !formData.confirmPassword}
          className={`border border-gray-500 px-4 py-1 text-sm ${
            passwordsMatch && formData.confirmPassword
              ? 'bg-gray-200 hover:bg-gray-300'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          
        >
          Register
        </button>
      </div>
    </form>
  );
}

export default RegisterCard;

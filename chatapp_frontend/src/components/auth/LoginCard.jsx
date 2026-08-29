import { useState } from 'react';

function LoginCard() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log(formData);
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div>
        <label className="block text-sm mb-1">Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          className="w-full border border-gray-400 px-2 py-1 outline-none focus:border-blue-600"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Password</label>

        <div className="flex">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            className="flex-1 border border-gray-400 border-r-0 px-2 py-1 outline-none focus:border-blue-600"
            name="password"
            value={formData.password}
            onChange={handleChange}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="border border-gray-400 bg-gray-200 px-3 text-sm hover:bg-gray-300"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          className="border border-gray-500 bg-gray-200 hover:bg-gray-300 px-4 py-1 text-sm"
          // onSubmit={handleSubmit}
        >
          Login
        </button>
      </div>
    </form>
  );
}

export default LoginCard;

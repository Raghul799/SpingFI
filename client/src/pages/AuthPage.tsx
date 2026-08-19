// client/src/pages/AuthPage.tsx
import React, { useState } from "react";
import API from "../api/axiosClient";

export const AuthPage = ({ onLoginSuccess }: { onLoginSuccess: () => void }) => {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    newPassword: "",
    monthlyIncome: 50000,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (mode === "forgot") {
        const response = await API.post("/auth/reset-password", {
          email: formData.email,
          newPassword: formData.newPassword,
        });

        setSuccess(response.data.message || "Password updated successfully!");
        setFormData((prev) => ({ ...prev, password: prev.newPassword, newPassword: "" }));
        setMode("login");
        return;
      }

      const isRegistering = mode === "register";
      const endpoint = isRegistering ? "/auth/register" : "/auth/login";
      const payload = isRegistering
        ? formData
        : { email: formData.email, password: formData.password };

      const response = await API.post(endpoint, payload);
      const { token } = response.data;

      localStorage.setItem("springfi_token", token);
      onLoginSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || "Authentication failed. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      <div className="w-full max-w-md bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-700">
        <h2 className="text-3xl font-bold text-center mb-2 text-indigo-400">SpringFi</h2>
        <p className="text-gray-400 text-center mb-6">
          {mode === "register" && "Create your AI financial account"}
          {mode === "login" && "Welcome back to your financial hub"}
          {mode === "forgot" && "Reset your account password"}
        </p>

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500 text-emerald-300 p-3 rounded mb-4 text-sm">
            {success}
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-gray-300">Full Name</label>
              <input
                type="text"
                required
                className="w-full mt-1 p-2.5 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300">Email Address</label>
            <input
              type="email"
              required
              className="w-full mt-1 p-2.5 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          {mode !== "forgot" ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-300">Password</label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setError("");
                      setSuccess("");
                    }}
                    className="text-xs text-indigo-400 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                className="w-full p-2.5 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-300">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Enter new password (min 6 chars)"
                className="w-full mt-1 p-2.5 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.newPassword}
                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
              />
            </div>
          )}

          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-gray-300">Monthly Income (₹)</label>
              <input
                type="number"
                required
                className="w-full mt-1 p-2.5 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.monthlyIncome}
                onChange={(e) => setFormData({ ...formData, monthlyIncome: Number(e.target.value) })}
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 font-semibold rounded-lg transition duration-200 mt-2 cursor-pointer"
          >
            {mode === "register" && "Sign Up"}
            {mode === "login" && "Sign In"}
            {mode === "forgot" && "Update & Reset Password"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          {mode === "register" ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "register" ? "login" : "register");
              setError("");
              setSuccess("");
            }}
            className="text-indigo-400 hover:underline font-medium cursor-pointer"
          >
            {mode === "register" ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
};
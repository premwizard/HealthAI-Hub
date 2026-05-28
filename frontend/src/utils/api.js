import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5003/api",
  timeout: 10000,
});

// ✅ Attach token automatically before each request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Auto-fill profile fields from stored user for relevant requests
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser && (config.method === 'post' || config.method === 'put') && config.data && typeof config.data === 'object') {
        const user = JSON.parse(storedUser);
        // If body has a 'profile' object, fill missing fields
        if (config.data.profile && typeof config.data.profile === 'object') {
          config.data.profile = { ...config.data.profile };
          ['age','weight','weight_kg','height','height_cm','gender','goal','activity_level'].forEach(k=>{
            if ((config.data.profile[k] === undefined || config.data.profile[k] === '') && user[k] !== undefined) {
              config.data.profile[k] = user[k];
            }
            // also support mapping weight/height keys
            if ((config.data.profile['weight'] === undefined || config.data.profile['weight'] === '') && user['weight_kg']) config.data.profile['weight'] = user['weight_kg'];
            if ((config.data.profile['height'] === undefined || config.data.profile['height'] === '') && user['height_cm']) config.data.profile['height'] = user['height_cm'];
          });
        } else {
          // If top-level body expects profile-like fields, merge them
          ['age','weight','weight_kg','height','height_cm','gender','goal','activity_level'].forEach(k=>{
            if ((config.data[k] === undefined || config.data[k] === '') && user[k] !== undefined) config.data[k] = user[k];
            if ((config.data['weight'] === undefined || config.data['weight'] === '') && user['weight_kg']) config.data['weight'] = user['weight_kg'];
            if ((config.data['height'] === undefined || config.data['height'] === '') && user['height_cm']) config.data['height'] = user['height_cm'];
          });
        }
      }
    } catch {
      // ignore autofill errors
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Handle 401 Unauthorized safely (no infinite reloads)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("⚠️ Token expired or unauthorized. Logging out user...");

      // Prevent redirect loop if already on login page
      const currentPath = window.location.pathname;
      if (currentPath !== "/login" && currentPath !== "/register") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        // Small delay to ensure cleanup before redirect
        setTimeout(() => {
          window.location.href = "/login";
        }, 200);
      }
    }
    return Promise.reject(error);
  }
);

export default api;

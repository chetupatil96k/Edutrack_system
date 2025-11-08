import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
});

export const createUser = (userData) => API.post("/users", userData);
export const loginUser = (credentials) => API.post("/auth/login", credentials);

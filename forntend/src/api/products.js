import axios from "axios";

const API_URL = "http://localhost:5000/products"; // backend port 5000

export const getProducts = (params) => axios.get(API_URL, { params });
export const getProduct = (id) => axios.get(`${API_URL}/${id}`);
export const addProduct = (data) => axios.post(API_URL, data);
export const updateProduct = (id, data) => axios.put(`${API_URL}/${id}`, data);
export const deleteProduct = (id) => axios.delete(`${API_URL}/${id}`);
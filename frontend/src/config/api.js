const API_BASE = (process.env.REACT_APP_API_URL || "https://e-commerce-voig.onrender.com/api").replace(/\/$/, "");

const apiUrl = (path = "") => {
    if (!path) return API_BASE;
    const ap = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
    console.log(ap);
    return ap;

};

const ENDPOINTS = {
    LOGIN: "/login",
    SIGNUP: "/signup",
    LOGOUT: "/logout",
    CATEGORIES: "/categories",
    IS_AUTH: "/isAuth",
    ADD_CART: "/add_cart",
    DELETE_CART: "/delete_cart",
    GET_CART: "/get_cart",
    GET_PRODUCTS: "/get",
    FILTER: "/filter",
    ADD_PRODUCT: "/add_product",
    PENDING_PRODUCTS: "/addProduct/pending",
    APPROVE_PRODUCT: "/addProduct/approve",
    REJECT_PRODUCT: "/addProduct/reject",
    CREATE_ORDER: "/create-order",
    VERIFY_PAYMENT: "/verify-payment",
};

export { API_BASE, apiUrl, ENDPOINTS };

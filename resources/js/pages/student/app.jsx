import React from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Main from "./main.jsx";

const rootElement = document.getElementById("student-root");

if (rootElement) {
    createRoot(rootElement).render(
        <BrowserRouter basename="/student">
            <Main />
        </BrowserRouter>
    );
} else {
    console.error("Student root element not found!");
}

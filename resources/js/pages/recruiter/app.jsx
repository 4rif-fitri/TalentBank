import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Main from "./main.jsx";

const rootElement = document.getElementById("recruiter-root");

if (rootElement) {
    createRoot(rootElement).render(
        <BrowserRouter basename="/recruiter">
            <Main />
        </BrowserRouter>
    );
} else {
    console.error("Student root element not found!");
}

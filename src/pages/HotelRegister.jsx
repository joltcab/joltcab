import React from "react";
import { Hotel } from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";
import HotelSignUpForm from "../components/auth/HotelSignUpForm";

export default function HotelRegister() {
  return (
    <AuthTabs
      role="hotel"
      roleLabel="Hotel"
      roleIcon={Hotel}
      signUpForm={HotelSignUpForm}
    />
  );
}
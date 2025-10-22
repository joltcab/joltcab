import React from "react";
import { Car } from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";
import DriverSignUpForm from "../components/auth/DriverSignUpForm";

export default function DriverRegister() {
  return (
    <AuthTabs
      role="driver"
      roleLabel="Driver"
      roleIcon={Car}
      signUpForm={DriverSignUpForm}
    />
  );
}
import React from "react";
import { Radio } from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";
import DispatcherSignUpForm from "../components/auth/DispatcherSignUpForm";

export default function DispatcherRegister() {
  return (
    <AuthTabs
      role="dispatcher"
      roleLabel="Dispatcher"
      roleIcon={Radio}
      signUpForm={DispatcherSignUpForm}
    />
  );
}
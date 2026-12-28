"use client";

import { useEffect, useState } from "react";
import { Assembly } from "./Scenes";

/** Adds a layer to the device as the required fields of `form` are completed. */
export default function FormAssembly({ form }: { form: string }) {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const el = document.getElementById(form) as HTMLFormElement;
    const check = () => {
      const needed = [...el.elements].filter((e): e is HTMLInputElement => "required" in e && Boolean(e.required));
      const done = needed.filter((e) => e.validity.valid).length;
      setCount(1 + Math.floor((done / needed.length) * 5));
    };
    el.addEventListener("input", check);
    const id = requestAnimationFrame(check);
    return () => { el.removeEventListener("input", check); cancelAnimationFrame(id); };
  }, [form]);

  return <Assembly count={count} label="A 3D device that gains a layer as you fill in the form" />;
}

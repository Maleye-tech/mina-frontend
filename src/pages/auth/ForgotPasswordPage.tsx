import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Logo } from "../../components/ui/Logo";
import { Button } from "../../components/ui/Primitives";
import { Field } from "../../components/auth/Field";
import { authService } from "../../services/authService";
import { errorMessage } from "../../lib/api";

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authService.forgotPassword(value);
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5 dark:bg-[#09111f]">
      <div className="w-full max-w-md rounded-[26px] border border-line bg-white p-8 shadow-card dark:border-white/8 dark:bg-panel">
        <Logo />
        <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-mina dark:bg-mina/10">
          <LockKeyhole />
        </div>
        <h1 className="mt-6 text-2xl font-extrabold">Mot de passe oublié ?</h1>
        {sent ? (
          <div className="mt-5 rounded-xl bg-teal-50 p-4 text-sm text-teal-800 dark:bg-mina/10 dark:text-teal-200">
            Si un compte correspond à <strong>{value}</strong>, tu recevras les instructions de
            réinitialisation.
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Entre ton email. Nous t’enverrons un lien sécurisé.
            </p>
            <div className="mt-6">
              <Field label="Email" value={value} onChange={setValue} />
            </div>
            {error && (
              <p className="mt-3 text-xs font-bold text-red-600 dark:text-red-400">{error}</p>
            )}
            <Button className="mt-5 w-full" disabled={loading}>
              {loading ? "Envoi en cours..." : "Envoyer le lien"}
            </Button>
          </form>
        )}
        <Link
          to="/login"
          className="mt-6 flex items-center justify-center gap-1 text-xs font-bold text-mina"
        >
          <ArrowLeft size={15} />
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}

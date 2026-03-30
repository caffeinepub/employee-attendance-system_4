import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Building2, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { ADMIN_CREDENTIAL, EMPLOYEE_CREDENTIALS } from "../data/employees";
import type { Session } from "../hooks/useSession";

interface LoginPageProps {
  onLogin: (session: Session) => void;
}

function PasswordInput({
  id,
  dataOcid,
  placeholder,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  dataOcid?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        data-ocid={dataOcid}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground transition-colors"
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"employee" | "admin">("employee");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    await new Promise((r) => setTimeout(r, 400));

    if (tab === "admin") {
      if (
        username === ADMIN_CREDENTIAL.username &&
        password === ADMIN_CREDENTIAL.password
      ) {
        onLogin({
          empCode: "ADMIN",
          name: "Administrator",
          department: "Administration",
          role: "admin",
          loggedIn: true,
        });
      } else {
        setError("Invalid admin credentials.");
      }
    } else {
      const cred = EMPLOYEE_CREDENTIALS[username.toLowerCase()];
      if (cred && cred.password === password) {
        onLogin({
          empCode: cred.empCode,
          name: cred.name,
          department: cred.department,
          role: "employee",
          loggedIn: true,
        });
      } else {
        setError("Invalid username or password.");
      }
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/5" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-accent/5" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md z-10"
      >
        {/* Logo header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <Building2 size={32} className="text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">AttendEase</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Employee Attendance Management System
          </p>
        </div>

        <Card className="shadow-card2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as "employee" | "admin");
                setError("");
              }}
            >
              <TabsList className="w-full mb-4">
                <TabsTrigger
                  value="employee"
                  className="flex-1"
                  data-ocid="login.employee.tab"
                >
                  Employee
                </TabsTrigger>
                <TabsTrigger
                  value="admin"
                  className="flex-1"
                  data-ocid="login.admin.tab"
                >
                  Admin
                </TabsTrigger>
              </TabsList>

              <TabsContent value="employee">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-username">Username</Label>
                    <Input
                      id="emp-username"
                      data-ocid="login.username.input"
                      placeholder="e.g. emp101"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-password">Password</Label>
                    <PasswordInput
                      id="emp-password"
                      dataOcid="login.password.input"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                  </div>
                  {error && (
                    <div
                      data-ocid="login.error_state"
                      className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 px-3 py-2 rounded-md"
                    >
                      <AlertCircle size={15} />
                      {error}
                    </div>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    data-ocid="login.submit_button"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 size={16} className="mr-2 animate-spin" />
                    ) : null}
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="admin">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-username">Admin Username</Label>
                    <Input
                      id="admin-username"
                      data-ocid="login.admin_username.input"
                      placeholder="admin"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-password">Password</Label>
                    <PasswordInput
                      id="admin-password"
                      dataOcid="login.admin_password.input"
                      placeholder="Enter admin password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  {error && (
                    <div
                      data-ocid="login.admin_error_state"
                      className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 px-3 py-2 rounded-md"
                    >
                      <AlertCircle size={15} />
                      {error}
                    </div>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    data-ocid="login.admin_submit_button"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 size={16} className="mr-2 animate-spin" />
                    ) : null}
                    {loading ? "Signing in..." : "Sign In as Admin"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            caffeine.ai
          </a>
        </p>
      </motion.div>
    </div>
  );
}

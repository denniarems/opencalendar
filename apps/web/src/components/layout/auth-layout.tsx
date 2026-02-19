interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">OpenCalendar</h1>
          <p className="mt-2 text-sm text-muted-foreground">Book meetings with ease</p>
        </div>
        {children}
      </div>
    </div>
  );
}

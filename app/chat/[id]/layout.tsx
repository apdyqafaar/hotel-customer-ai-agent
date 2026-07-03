interface ChatIdLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    id: string;
  }>;
}

export default async function ChatIdLayout({
  children,
  params,
}: ChatIdLayoutProps) {
  const { id } = await params;

  return <>{children}</>;
}
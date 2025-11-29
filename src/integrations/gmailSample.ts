// Placeholder for Gmail OAuth + message fetch
// Use expo-auth-session or native modules to obtain OAuth tokens and fetch Gmail threads.
export async function fetchGmailBills(sendToBackend: (messages: { subject: string; snippet: string }[]) => Promise<void>) {
  // TODO: implement OAuth + Gmail REST fetch
  const sample = [
    { subject: "Your card statement is ready", snippet: "Total due INR 5,480 by Dec 12" },
    { subject: "Upwork Payout", snippet: "You received $420 from Client X" },
  ];
  await sendToBackend(sample);
}

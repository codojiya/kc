import { redirect } from 'next/navigation';

export default function DemoIndexRoute() {
  redirect('/demo/dispatch');
}

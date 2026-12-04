import { post } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';

export type ContactFormPayload = {
  CustomerEmail: string;
  firstName: string;
  lastName: string;
  message: string;
};

export async function submitContactForm(payload: ContactFormPayload): Promise<void> {
  const response = await post<unknown>(API_ENDPOINTS.contact.submit, payload);
  if (!response.success) {
    throw new Error(response.message || 'Unable to submit the contact form.');
  }
}

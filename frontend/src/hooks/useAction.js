import { useState } from 'react';
import toast from 'react-hot-toast';

/**
 * Runs an API call for a button or form. Shows the server's answer as a toast and returns it, or
 * returns null when the call failed.
 */
export const useAction = action => {
  const [isPending, setIsPending] = useState(false);

  const run = async argument => {
    setIsPending(true);
    try {
      const result = await action(argument);
      if (result?.message) toast.success(result.message);
      return result;
    } catch (error) {
      toast.error(error.message);
      return null;
    } finally {
      setIsPending(false);
    }
  };

  return [run, isPending];
};

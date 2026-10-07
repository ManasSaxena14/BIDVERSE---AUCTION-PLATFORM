import { useEffect, useState } from 'react';
import { isIntroDone, whenIntroDone } from '../lib/intro';

/** True once the preloader has finished (immediately if it never ran). */
const useIntroDone = () => {
  const [ready, setReady] = useState(isIntroDone());
  useEffect(() => whenIntroDone(() => setReady(true)), []);
  return ready;
};

export default useIntroDone;

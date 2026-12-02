"use client";

import { FetchDataProp } from '@/types/utils';
import {fetchData} from '@/utils/http';
import { useState, useEffect} from 'react';

const useFetchData = (opts:FetchDataProp) => {

  const {url, method, body} = opts;
  // Starts true because the effect below fetches on mount.
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({});
  const [err, setErr] = useState(null);

  useEffect(() => {
    const fetchResponse = async () => {
      try {
        const { data, err } = await fetchData({url, method, body});
        if (data) {
          setData(data);
        } else {
          setErr(err);
        }
      } catch {}
      setLoading(false);
    }
    fetchResponse();
  },[url,method,body]);

  return {data,loading,err}
}


export default useFetchData;
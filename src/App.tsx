import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import type { DataItem } from "./types";
import DataList from "./DataList/DataList";
import debounce from "lodash.debounce";

const DATA_URL = "https://jsonplaceholder.typicode.com/posts";
const DEFAULT_ERROR_MSG = "Failed to fetch data";
const DEBOUNCE_UPDATE = 500;

function App() {
  const [data, setData] = useState<DataItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch(DATA_URL);
      if (!response.ok) {
        throw new Error(`${DEFAULT_ERROR_MSG}. Status: ${response.status}`);
      }
      const result: DataItem[] = await response.json();
      setData(result);
    } catch (e: unknown) {
      setError((e as Error).message ?? DEFAULT_ERROR_MSG);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const debouncedFetchData = useRef(debounce(fetchData, DEBOUNCE_UPDATE));

  const onUpdateData = () => {
    setIsLoading(true);
    debouncedFetchData.current();
  };

  return (
    <>
      <button onClick={onUpdateData} className="update-btn">
        Update
      </button>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <>{error ? <div>{error}</div> : <DataList data={data} />}</>
      )}
    </>
  );
}

export default App;

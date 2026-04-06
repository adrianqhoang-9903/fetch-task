import type { DataItem } from "../types";
import './DataList.css';

const DataList = ({ data }: { data: DataItem[] }) => {
  return (
    <div className="data-list">
      {data.map((item) => (
        <div key={item.id} className="data-item">
          <h4>{item.title}</h4>
          <p>{item.body}</p>
        </div>
      ))}
    </div>
  )
};

export default DataList;

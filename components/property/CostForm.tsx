"use client";
import { fetchData } from "@/utils/http";
import { useState } from "react";
import { showToast } from "@/components/common/Toast";
import { EMPTY_PROPERTY } from "@/types/property";
import usePropertyStore from "@/stores/propertyStore";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import SelectGroup from "@/components/common/SelectGroup";
import FormBackdrop from "@/components/common/form/FormBackdrop";
import FormTitle from "@/components/common/form/FormTitle";
import { Cost, COST_TP_ARRAY } from "@/types/cost";
import useAppStore from "@/stores/appStore";

interface PropertyFormProps {
  propertyId: string;
  showCostForm: (show: boolean) => void;
  cost?: Cost;
}

export default function CostForm({
  showCostForm,
  cost,
  propertyId
}: PropertyFormProps) {
  const { fetchPropertyStats } = usePropertyStore();
  const {t} = useAppStore();

  const [curCost, setCurCost] = useState<Cost | undefined>(cost);

  // Reset the edited cost when the `cost` prop changes.
  const [prevCost, setPrevCost] = useState(cost);
  if (cost !== prevCost) {
    setPrevCost(cost);
    setCurCost(cost);
  }

  const handleCostSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Both create and update go to the same route; PUT identifies the cost by `_id` in the body.
    const method = curCost?._id ? "PUT" : "POST";
    const url = `/api/properties/${propertyId}/costs`;
    const { msg, err } = await fetchData({ url, method, body: curCost });
    showCostForm(false);
    showToast(err || msg);
    fetchPropertyStats({propertyId});
    setCurCost(EMPTY_PROPERTY);
  };

  return (
    <FormBackdrop>
      <form
        className="form-container"
        onSubmit={handleCostSubmit}
      >
        <FormTitle title="Add New Cost" />
        <Input
          type="number"
          placeholder="Amount"
          value={curCost?.amount || ""}
          onChange={(e) =>
            setCurCost({ ...curCost, amount: e.target.value })
          }
        />
        <Input
          type="date"
          placeholder="Date"
          value={curCost?.date || ""}
          onChange={(e) =>
            setCurCost({ ...curCost, date: e.target.value })
          }
        />
        <SelectGroup
          value={curCost?.tp || ""}
          label="Property Type"
          options={COST_TP_ARRAY}
          handleSelect={(value) =>
            setCurCost({ ...curCost, tp: value })
          }
        />
        <div className="flex justify-between">
          <Button tl={t(`dashboard.Add`)} handleClick={()=>{}} />
          <Button tl={t(`dashboard.Cancel`)} handleClick={()=>{showCostForm(false)}} tp="danger" />
        </div>
      </form>
    </FormBackdrop>
  );
}

import { useMemo } from "react";
import { useMenus } from "./useMenus";
import { buildMenuTree } from "../utils/buildMenuTree";
import { ADMINISTRATION_NODE, TRAVEL_NODE } from "../config/menuConfig";

export function useMenuTree() {
  const { menus, loading, error, refetch } = useMenus();

  const userType = useMemo(() => localStorage.getItem("userType"), []);

  const menuTree = useMemo(() => {
    // Travel comes right after Dashboard ("00"); at the start when the user has no Dashboard menu
    const tree = buildMenuTree(menus);
    const dashboardIndex = tree.findIndex((node) => node.fmenuid === "00");
    tree.splice(dashboardIndex + 1, 0, TRAVEL_NODE);

    if (userType === "AU") {
      tree.push(ADMINISTRATION_NODE);
    }

    return tree;
  }, [menus, userType]);

  return { menuTree, loading, error, refetch };
}

import Layout from "../Layout/Layout";
import UserProvider from "../features/auth/UserProvider";

import { usePageTitle } from "./usePageTitle";

// Racine du routeur : le UserProvider doit vivre sous le routeur (il navigue sur un 401). Elle donne aussi
// son titre à chaque page (RGAA 8.6).
const Root = () => {
  usePageTitle();
  return (
    <UserProvider>
      <Layout />
    </UserProvider>
  );
};

export default Root;

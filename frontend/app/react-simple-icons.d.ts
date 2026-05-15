declare module "react-simple-icons" {
  import type { ComponentType, SVGProps } from "react";

  export interface IReactSimpleIconsProps extends SVGProps<SVGSVGElement> {
    name: string;
  }

  const Icon: ComponentType<IReactSimpleIconsProps>;

  export default Icon;
}

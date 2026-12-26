import { useId } from "react";
import { Button, Flex, Form, Space, TextInput } from "@nyaapet/ui";

export default function Example() {
  const name = useId();
  return (
    <Form
      component={false}
      name={name}
      initialValues={{ folders: ["照片", "地图"] }}
    >
      <Form.List name="folders">
        {(fields, { add, remove }) => (
          <Flex vertical gap="small">
            {fields.map(({ name, key }, index) => (
              <Space.Compact block key={key}>
                <Form.Item name={name} noStyle>
                  <TextInput
                    aria-label={"文件夹 " + (index + 1)}
                    placeholder="文件夹名称"
                  />
                </Form.Item>
                <Button
                  type="button"
                  aria-label={"移除文件夹 " + (index + 1)}
                  onClick={() => remove(name)}
                >
                  移除
                </Button>
              </Space.Compact>
            ))}
            <Button type="button" onClick={() => add("")}>
              添加文件夹
            </Button>
          </Flex>
        )}
      </Form.List>
    </Form>
  );
}

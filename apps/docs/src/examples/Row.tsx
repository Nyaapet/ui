import { Col, TextInput, Row } from "@nyaapet/ui";

export default function Example() {
  return (
    <Row gutter={[16, 12]}>
      <Col xs={24} md={12} xl={16}>
        <TextInput aria-label="文件名" placeholder="文件名" />
      </Col>
      <Col xs={24} md={12} xl={8}>
        <TextInput aria-label="扩展名" placeholder="扩展名" />
      </Col>
    </Row>
  );
}

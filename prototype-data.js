/* 협의용 예시 데이터
 * tests/fake_twc.py의 데모 모델을 수집한 data/latest 결과를 그대로 담았습니다.
 * 실제 모델 데이터가 아니며, web/prototype.html을 서버 없이 열기 위해 사용합니다.
 */
window.PROTOTYPE_DATA = {
  "summary": {
    "project_label": "데모 항공기 (예시 데이터)",
    "resource_id": "11111111-2222-3333-4444-555555555555",
    "revision": 2,
    "collected_at": "2026-12-03T21:44:22+09:00",
    "element_count": 23,
    "model_root_name": "Model",
    "truncated": false,
    "type_counts": {
      "Requirement": 5,
      "Package": 4,
      "Block": 3,
      "Port": 3,
      "Satisfy": 3,
      "TestCase": 2,
      "Verify": 2,
      "Model": 1
    }
  },
  "tree": {
    "root": "c42d779b-9a9b-53e3-95b4-824f6ff26ff8",
    "nodes": {
      "c42d779b-9a9b-53e3-95b4-824f6ff26ff8": {
        "n": "Model",
        "t": "Model",
        "u": "Model",
        "s": [],
        "o": null,
        "c": [
          "98d09ac0-554a-5612-87c9-182379123cbf",
          "27f49aeb-7528-5685-808e-204d9563caf6",
          "f6b5bc4a-e83a-5d15-a051-e3b917ad0535",
          "e6821da8-8715-581b-a396-42f6ea168ae1"
        ]
      },
      "98d09ac0-554a-5612-87c9-182379123cbf": {
        "n": "01 요구사항",
        "t": "Package",
        "u": "Package",
        "s": [],
        "o": "c42d779b-9a9b-53e3-95b4-824f6ff26ff8",
        "c": [
          "d0a76c3d-dcd2-5071-a389-43fa28a51b32",
          "10966830-766c-5bcd-8853-ad206ea03c66",
          "f29946b0-3ce3-5126-9277-4170f7bb7639",
          "84e14655-0ca8-5f34-9903-8f0199df2e0f",
          "6b1ab64d-5edc-5b90-9881-5497e5f9a86b"
        ]
      },
      "27f49aeb-7528-5685-808e-204d9563caf6": {
        "n": "02 논리 아키텍처",
        "t": "Package",
        "u": "Package",
        "s": [],
        "o": "c42d779b-9a9b-53e3-95b4-824f6ff26ff8",
        "c": [
          "879c81e6-b6d7-572e-b2db-3bc940dfb8ff",
          "fa12634b-a18d-5166-bc6c-5c4c0951cf26",
          "a412e16c-9ea2-53dd-be6b-255ce91f3164"
        ]
      },
      "f6b5bc4a-e83a-5d15-a051-e3b917ad0535": {
        "n": "03 검증",
        "t": "Package",
        "u": "Package",
        "s": [],
        "o": "c42d779b-9a9b-53e3-95b4-824f6ff26ff8",
        "c": [
          "9b3b887d-1093-52b3-bfb0-994efd064fc8",
          "ec6325d4-a177-56f5-ae97-8b7eba445948"
        ]
      },
      "e6821da8-8715-581b-a396-42f6ea168ae1": {
        "n": "04 추적성",
        "t": "Package",
        "u": "Package",
        "s": [],
        "o": "c42d779b-9a9b-53e3-95b4-824f6ff26ff8",
        "c": [
          "b277078c-7f36-57e4-b7f8-fdcdd87e83bb",
          "78dfbcfc-ce9d-51ee-8a6a-2a003cdb1c52",
          "8e3b928c-d658-5cb6-ab80-572e95481289",
          "ed7c694c-6302-52e6-b52d-bc9ed6254dce",
          "5294e36f-bd70-534f-a137-8056287434c7"
        ]
      },
      "d0a76c3d-dcd2-5071-a389-43fa28a51b32": {
        "n": "REQ-001 전원 공급 연속성",
        "t": "Requirement",
        "u": "Class",
        "s": [
          "Requirement"
        ],
        "o": "98d09ac0-554a-5612-87c9-182379123cbf",
        "c": []
      },
      "10966830-766c-5bcd-8853-ad206ea03c66": {
        "n": "REQ-002 비행 데이터 기록",
        "t": "Requirement",
        "u": "Class",
        "s": [
          "Requirement"
        ],
        "o": "98d09ac0-554a-5612-87c9-182379123cbf",
        "c": []
      },
      "f29946b0-3ce3-5126-9277-4170f7bb7639": {
        "n": "REQ-003 제어 명령 응답 시간",
        "t": "Requirement",
        "u": "Class",
        "s": [
          "Requirement"
        ],
        "o": "98d09ac0-554a-5612-87c9-182379123cbf",
        "c": []
      },
      "84e14655-0ca8-5f34-9903-8f0199df2e0f": {
        "n": "REQ-004 정비 접근성",
        "t": "Requirement",
        "u": "Class",
        "s": [
          "Requirement"
        ],
        "o": "98d09ac0-554a-5612-87c9-182379123cbf",
        "c": []
      },
      "6b1ab64d-5edc-5b90-9881-5497e5f9a86b": {
        "n": "REQ-005 탑재 중량 제한 (TBD)",
        "t": "Requirement",
        "u": "Class",
        "s": [
          "Requirement"
        ],
        "o": "98d09ac0-554a-5612-87c9-182379123cbf",
        "c": []
      },
      "879c81e6-b6d7-572e-b2db-3bc940dfb8ff": {
        "n": "비행 제어 서브시스템",
        "t": "Block",
        "u": "Class",
        "s": [
          "Block"
        ],
        "o": "27f49aeb-7528-5685-808e-204d9563caf6",
        "c": [
          "512c247b-0e84-5618-a9b1-9e1f3adc84ab"
        ]
      },
      "fa12634b-a18d-5166-bc6c-5c4c0951cf26": {
        "n": "전기 전원 서브시스템",
        "t": "Block",
        "u": "Class",
        "s": [
          "Block"
        ],
        "o": "27f49aeb-7528-5685-808e-204d9563caf6",
        "c": [
          "a05abbb9-bf59-5a36-a257-438de35f41f6"
        ]
      },
      "a412e16c-9ea2-53dd-be6b-255ce91f3164": {
        "n": "항전 서브시스템",
        "t": "Block",
        "u": "Class",
        "s": [
          "Block"
        ],
        "o": "27f49aeb-7528-5685-808e-204d9563caf6",
        "c": [
          "051f3166-a796-51f8-a812-d08434a0959b"
        ]
      },
      "9b3b887d-1093-52b3-bfb0-994efd064fc8": {
        "n": "전원 전환 시험",
        "t": "TestCase",
        "u": "Activity",
        "s": [
          "TestCase"
        ],
        "o": "f6b5bc4a-e83a-5d15-a051-e3b917ad0535",
        "c": []
      },
      "ec6325d4-a177-56f5-ae97-8b7eba445948": {
        "n": "응답 시간 시험",
        "t": "TestCase",
        "u": "Activity",
        "s": [
          "TestCase"
        ],
        "o": "f6b5bc4a-e83a-5d15-a051-e3b917ad0535",
        "c": []
      },
      "b277078c-7f36-57e4-b7f8-fdcdd87e83bb": {
        "n": "",
        "t": "Satisfy",
        "u": "Abstraction",
        "s": [
          "Satisfy"
        ],
        "o": "e6821da8-8715-581b-a396-42f6ea168ae1",
        "c": []
      },
      "78dfbcfc-ce9d-51ee-8a6a-2a003cdb1c52": {
        "n": "",
        "t": "Satisfy",
        "u": "Abstraction",
        "s": [
          "Satisfy"
        ],
        "o": "e6821da8-8715-581b-a396-42f6ea168ae1",
        "c": []
      },
      "8e3b928c-d658-5cb6-ab80-572e95481289": {
        "n": "",
        "t": "Satisfy",
        "u": "Abstraction",
        "s": [
          "Satisfy"
        ],
        "o": "e6821da8-8715-581b-a396-42f6ea168ae1",
        "c": []
      },
      "ed7c694c-6302-52e6-b52d-bc9ed6254dce": {
        "n": "",
        "t": "Verify",
        "u": "Abstraction",
        "s": [
          "Verify"
        ],
        "o": "e6821da8-8715-581b-a396-42f6ea168ae1",
        "c": []
      },
      "5294e36f-bd70-534f-a137-8056287434c7": {
        "n": "",
        "t": "Verify",
        "u": "Abstraction",
        "s": [
          "Verify"
        ],
        "o": "e6821da8-8715-581b-a396-42f6ea168ae1",
        "c": []
      },
      "512c247b-0e84-5618-a9b1-9e1f3adc84ab": {
        "n": "비행 제어 서브시스템 인터페이스",
        "t": "Port",
        "u": "Port",
        "s": [],
        "o": "879c81e6-b6d7-572e-b2db-3bc940dfb8ff",
        "c": []
      },
      "a05abbb9-bf59-5a36-a257-438de35f41f6": {
        "n": "전기 전원 서브시스템 인터페이스",
        "t": "Port",
        "u": "Port",
        "s": [],
        "o": "fa12634b-a18d-5166-bc6c-5c4c0951cf26",
        "c": []
      },
      "051f3166-a796-51f8-a812-d08434a0959b": {
        "n": "항전 서브시스템 인터페이스",
        "t": "Port",
        "u": "Port",
        "s": [],
        "o": "a412e16c-9ea2-53dd-be6b-255ce91f3164",
        "c": []
      }
    }
  },
  "metrics": {
    "meta": {
      "project_label": "데모 항공기 (예시 데이터)",
      "resource_id": "11111111-2222-3333-4444-555555555555",
      "revision": 2,
      "collected_at": "2026-12-03T21:44:22+09:00",
      "element_count": 23,
      "model_root_name": "Model",
      "truncated": false
    },
    "requirements": {
      "total": 5,
      "satisfied": 3,
      "verified": 2,
      "satisfy_coverage": 60.0,
      "verify_coverage": 40.0,
      "unsatisfied": [
        {
          "id": "84e14655-0ca8-5f34-9903-8f0199df2e0f",
          "name": "REQ-004 정비 접근성"
        },
        {
          "id": "6b1ab64d-5edc-5b90-9881-5497e5f9a86b",
          "name": "REQ-005 탑재 중량 제한 (TBD)"
        }
      ],
      "unsatisfied_count": 2,
      "unverified": [
        {
          "id": "10966830-766c-5bcd-8853-ad206ea03c66",
          "name": "REQ-002 비행 데이터 기록"
        },
        {
          "id": "84e14655-0ca8-5f34-9903-8f0199df2e0f",
          "name": "REQ-004 정비 접근성"
        },
        {
          "id": "6b1ab64d-5edc-5b90-9881-5497e5f9a86b",
          "name": "REQ-005 탑재 중량 제한 (TBD)"
        }
      ],
      "unverified_count": 3,
      "unlinked": [
        {
          "id": "10966830-766c-5bcd-8853-ad206ea03c66",
          "name": "REQ-002 비행 데이터 기록",
          "missing": [
            "verify"
          ]
        },
        {
          "id": "84e14655-0ca8-5f34-9903-8f0199df2e0f",
          "name": "REQ-004 정비 접근성",
          "missing": [
            "satisfy",
            "verify"
          ]
        },
        {
          "id": "6b1ab64d-5edc-5b90-9881-5497e5f9a86b",
          "name": "REQ-005 탑재 중량 제한 (TBD)",
          "missing": [
            "satisfy",
            "verify"
          ]
        }
      ],
      "unlinked_count": 3
    },
    "relations": {
      "by_kind": {
        "satisfy": 3,
        "verify": 2,
        "trace": 0
      },
      "unresolved": [],
      "unresolved_count": 0
    },
    "tbd": {
      "count": 1,
      "items": [
        {
          "id": "6b1ab64d-5edc-5b90-9881-5497e5f9a86b",
          "name": "REQ-005 탑재 중량 제한 (TBD)"
        }
      ]
    }
  }
};

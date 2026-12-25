# Phase 3 prerequisites

**PARTIALLY READY — ACTION REQUIRED**

- Resolve the 150 MB total working set gap and variable startup. Measure repeated warm and cold runs with WebView2 included. Request explicit sign-off before adopting any change to the budget.
- Validate the stamped build on target Windows environments. Complete the missing checks in [the test report](PHASE_2_TEST_REPORT.md). Installer execution needs host approval. Distribution requires signing and release authorization.
- Exercise failures under sustained use. Review storage durability, including two independent preference stores, log retention and recovery-required entries. Confirm how pending simulated events should replay after a failed batch.
- Before adding networking, agree on trusted device identity, authentication boundaries, consent renewal, transport security, disconnection and revocation tests. Confirm the scope of real device testing.
- Obtain approval to start Phase 3. No transport, media engine, remote input, signing, installation or publication is part of this handoff.

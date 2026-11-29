import unittest
from unittest.mock import Mock

from .play import make_handler


class SpectatorResponseTest(unittest.TestCase):
    def test_closed_windows_tab_during_reply(self):
        stream = Mock()
        stream.wfile.write.side_effect = ConnectionAbortedError(10053, "connection closed")
        handler = make_handler(None, None)
        handler.send(stream, b"{}", "application/json")
        stream.wfile.write.assert_called_once_with(b"{}")
